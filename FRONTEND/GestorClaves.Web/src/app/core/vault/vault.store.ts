import { Injectable, computed, signal } from '@angular/core';
import { estimateStrength } from '../crypto/strength';
import { demoCredentials } from './demo-data';
import { Credential, CredentialView, Issue, toneOf } from './vault.models';

const DAY = 86_400_000;
const OLD_AFTER_DAYS = 365;
const AUTO_LOCK_SECONDS = 300;

export interface NewCredential {
  service: string;
  username: string;
  password: string;
  url: string;
}

/**
 * In-memory vault for the demo build. There is no crypto or backend yet:
 * unlocking only gates the UI and nothing leaves the browser.
 */
@Injectable({ providedIn: 'root' })
export class VaultStore {
  private readonly items = signal<Credential[]>([]);
  private readonly now = signal(Date.now());
  private lockTimer: ReturnType<typeof setInterval> | null = null;

  readonly unlocked = signal(false);
  readonly secondsLeft = signal(AUTO_LOCK_SECONDS);

  readonly credentials = computed<CredentialView[]>(() => {
    const list = this.items();
    const now = this.now();
    const counts = new Map<string, number>();
    for (const c of list) counts.set(c.password, (counts.get(c.password) ?? 0) + 1);

    return list
      .map((c) => {
        const strength = estimateStrength(c.password);
        const ageDays = Math.max(0, Math.floor((now - c.changedAt) / DAY));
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

  /** One strand per credential, in a stable order, for the vault rosette. */
  readonly strands = computed(() => this.credentials().map((c) => toneOf(c.issues)));

  unlock(): void {
    if (!this.items().length) this.items.set(demoCredentials(Date.now()));
    this.now.set(Date.now());
    this.unlocked.set(true);
    this.touch();
    this.startTimer();
  }

  lock(): void {
    this.unlocked.set(false);
    if (this.lockTimer) clearInterval(this.lockTimer);
    this.lockTimer = null;
  }

  /** Resets the inactivity countdown. */
  touch(): void {
    this.secondsLeft.set(AUTO_LOCK_SECONDS);
  }

  add(input: NewCredential): CredentialView | undefined {
    const id = `c${Date.now().toString(36)}`;
    this.items.update((list) => [
      ...list,
      {
        id,
        service: input.service.trim(),
        username: input.username.trim(),
        password: input.password,
        url: input.url.trim(),
        category: 'trabajo',
        changedAt: Date.now(),
      },
    ]);
    this.now.set(Date.now());
    return this.credentials().find((c) => c.id === id);
  }

  private startTimer(): void {
    if (this.lockTimer) clearInterval(this.lockTimer);
    this.lockTimer = setInterval(() => {
      const next = this.secondsLeft() - 1;
      if (next <= 0) this.lock();
      else this.secondsLeft.set(next);
    }, 1000);
  }
}
