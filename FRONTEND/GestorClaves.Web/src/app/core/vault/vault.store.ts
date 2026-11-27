import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { ApiError, VaultItemDto } from '../api/api.models';
import { VaultApi } from '../api/vault-api';
import { SessionService } from '../auth/session.service';
import { estimateStrength } from '../crypto/strength';
import { decryptJson, encryptJson } from '../crypto/vault-crypto';
import { demoSecrets } from './demo-data';
import { Credential, CredentialInput, CredentialSecret, CredentialView, Issue, toneOf } from './vault.models';

const DAY = 86_400_000;
const OLD_AFTER_DAYS = 365;

export type LoadState = 'idle' | 'loading' | 'ready' | 'error';

/**
 * Decrypted vault, in memory only while unlocked. Every write is encrypted
 * in the browser before it reaches the API; health is computed here because
 * the server cannot see passwords.
 */
@Injectable({ providedIn: 'root' })
export class VaultStore {
  private readonly api = inject(VaultApi);
  private readonly session = inject(SessionService);
  private readonly items = signal<Credential[]>([]);
  private readonly now = signal(Date.now());

  readonly state = signal<LoadState>('idle');
  /** Items whose ciphertext could not be decrypted (corrupted or tampered). */
  readonly unreadable = signal(0);

  constructor() {
    effect(() => {
      if (!this.session.unlocked()) {
        this.items.set([]);
        this.unreadable.set(0);
        this.state.set('idle');
      }
    });
  }

  readonly credentials = computed<CredentialView[]>(() => {
    const list = this.items();
    const now = this.now();
    const counts = new Map<string, number>();
    for (const c of list) counts.set(c.password, (counts.get(c.password) ?? 0) + 1);

    return list
      .map((c) => {
        const strength = estimateStrength(c.password);
        const ageDays = Math.max(0, Math.floor((now - c.passwordChangedAt) / DAY));
        const issues: Issue[] = [];
        if ((counts.get(c.password) ?? 0) > 1) issues.push('reutilizada');
        if (strength.level === 'debil') issues.push('debil');
        if (ageDays > OLD_AFTER_DAYS) issues.push('antigua');
        const health = Math.max(
          0,
          1 - (issues.includes('debil') ? 0.55 : 0) - (issues.includes('reutilizada') ? 0.45 : 0) - (issues.includes('antigua') ? 0.2 : 0),
        );
        return { ...c, strength, issues, ageDays, health };
      })
      .sort((a, b) => a.service.localeCompare(b.service, 'es'));
  });

  readonly score = computed(() => {
    const list = this.credentials();
    if (!list.length) return 100;
    return Math.round((list.reduce((s, c) => s + c.health, 0) / list.length) * 100);
  });

  readonly issueCounts = computed(() => {
    const counts: Record<Issue, number> = { reutilizada: 0, debil: 0, antigua: 0 };
    for (const c of this.credentials()) for (const i of c.issues) counts[i]++;
    return counts;
  });

  readonly needsAttention = computed(() => this.credentials().filter((c) => c.issues.length > 0).length);

  /** Credentials that share a password, grouped; computed only in the browser. */
  readonly reusedGroups = computed(() => {
    const groups = new Map<string, CredentialView[]>();
    for (const c of this.credentials()) {
      if (!c.issues.includes('reutilizada')) continue;
      groups.set(c.password, [...(groups.get(c.password) ?? []), c]);
    }
    return [...groups.values()];
  });

  /** One strand per credential, in a stable order, for the vault rosette. */
  readonly strands = computed(() => this.credentials().map((c) => toneOf(c.issues)));

  byId(id: string): CredentialView | undefined {
    return this.credentials().find((c) => c.id === id);
  }

  async load(): Promise<void> {
    if (this.state() === 'loading') return;
    this.state.set('loading');
    try {
      const dtos = await this.api.getItems();
      const key = this.session.vaultKey();
      const results = await Promise.allSettled(dtos.map((d) => this.decrypt(d, key)));
      this.items.set(results.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : [])));
      this.unreadable.set(results.filter((r) => r.status === 'rejected').length);
      this.now.set(Date.now());
      this.state.set('ready');
    } catch (err) {
      this.state.set('error');
      throw err;
    }
  }

  async add(input: CredentialInput): Promise<Credential> {
    const id = crypto.randomUUID();
    const secret: CredentialSecret = { ...clean(input), passwordChangedAt: Date.now() };
    const dto = await this.api.createItem({ id, data: await encryptJson(secret, this.session.vaultKey(), id) });
    const created = { ...secret, id, revision: dto.revision, updatedAt: dto.updatedAt };
    this.items.update((list) => [...list, created]);
    this.now.set(Date.now());
    return created;
  }

  async update(id: string, input: CredentialInput): Promise<Credential> {
    const current = this.items().find((c) => c.id === id);
    if (!current) throw new ApiError('not_found');
    const next = clean(input);
    const secret: CredentialSecret = {
      ...next,
      passwordChangedAt: next.password !== current.password ? Date.now() : current.passwordChangedAt,
    };
    const dto = await this.api.updateItem(id, {
      data: await encryptJson(secret, this.session.vaultKey(), id),
      revision: current.revision,
    });
    const updated = { ...secret, id, revision: dto.revision, updatedAt: dto.updatedAt };
    this.items.update((list) => list.map((c) => (c.id === id ? updated : c)));
    this.now.set(Date.now());
    return updated;
  }

  async remove(id: string): Promise<void> {
    await this.api.deleteItem(id);
    this.items.update((list) => list.filter((c) => c.id !== id));
  }

  /** Demo mode only: fills an empty vault with the synthetic sample set. */
  async seedDemo(): Promise<void> {
    const key = this.session.vaultKey();
    for (const secret of demoSecrets(Date.now())) {
      const id = crypto.randomUUID();
      await this.api.createItem({ id, data: await encryptJson(secret, key, id) });
    }
    await this.load();
  }

  private async decrypt(dto: VaultItemDto, key: CryptoKey): Promise<Credential> {
    const secret = await decryptJson<CredentialSecret>(dto.data, key, dto.id);
    return { ...secret, notes: secret.notes ?? '', id: dto.id, revision: dto.revision, updatedAt: dto.updatedAt };
  }
}

function clean(input: CredentialInput): CredentialInput {
  return {
    service: input.service.trim(),
    username: input.username.trim(),
    password: input.password,
    url: input.url.trim().replace(/^https?:\/\//i, '').replace(/\/$/, ''),
    notes: input.notes.trim(),
  };
}
