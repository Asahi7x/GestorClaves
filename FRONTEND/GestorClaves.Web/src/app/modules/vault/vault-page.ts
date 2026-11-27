import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, input, signal, viewChild } from '@angular/core';
import { API_CONFIG } from '../../core/api/api.config';
import { errorMessage } from '../../core/api/error-messages';
import { ClipboardService } from '../../core/clipboard/clipboard.service';
import { DraftService } from '../../core/vault/draft.service';
import { CredentialInput, Issue, Tone } from '../../core/vault/vault.models';
import { VaultStore } from '../../core/vault/vault.store';
import { Icon } from '../../shared/icon/icon';
import { Rosette } from '../../shared/rosette/rosette';
import { CredentialForm } from './credential-form/credential-form';
import { CredentialRow } from './credential-row/credential-row';

type Filter = 'todas' | Issue;

@Component({
  selector: 'app-vault-page',
  imports: [Icon, Rosette, CredentialRow, CredentialForm],
  templateUrl: './vault-page.html',
  styleUrl: './vault-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown)': 'onKey($event)' },
})
export class VaultPage {
  protected readonly vault = inject(VaultStore);
  private readonly clipboard = inject(ClipboardService);
  private readonly draft = inject(DraftService);
  protected readonly demo = inject(API_CONFIG).mode === 'demo';
  private readonly search = viewChild<ElementRef<HTMLInputElement>>('search');

  /** `?abrir=<id>` opens that credential (links from Salud and Actividad). */
  readonly abrir = input<string>();
  /** `?filtro=reutilizada|debil|antigua` */
  readonly filtro = input<string>();

  protected readonly query = signal('');
  protected readonly filter = signal<Filter>('todas');
  protected readonly openId = signal<string | null>(null);
  protected readonly adding = signal(false);
  protected readonly addInitial = signal<Partial<CredentialInput> | null>(null);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly seeding = signal(false);
  protected readonly loadingStrands: Tone[] = ['ok', 'ok', 'ok', 'ok'];
  protected readonly ghostStrands: Tone[] = ['ok', 'ok', 'ok'];

  protected readonly filters = computed(() => {
    const c = this.vault.issueCounts();
    return [
      { id: 'todas' as Filter, label: 'Todas', count: this.vault.credentials().length },
      { id: 'reutilizada' as Filter, label: 'Reutilizadas', count: c.reutilizada },
      { id: 'debil' as Filter, label: 'Débiles', count: c.debil },
      { id: 'antigua' as Filter, label: 'Antiguas', count: c.antigua },
    ];
  });

  protected readonly visible = computed(() => {
    const q = this.query().trim().toLocaleLowerCase('es');
    const f = this.filter();
    return this.vault
      .credentials()
      .filter((c) => f === 'todas' || c.issues.includes(f))
      .filter((c) => !q || `${c.service} ${c.username} ${c.url} ${c.notes}`.toLocaleLowerCase('es').includes(q));
  });

  protected readonly empty = computed(() => this.vault.state() === 'ready' && this.vault.credentials().length === 0);
  protected readonly lobes = computed(() => 4 + Math.round(this.vault.score() / 14));
  protected readonly verdict = computed(() => {
    const n = this.vault.needsAttention();
    const total = this.vault.credentials().length;
    if (!n) return `Las ${total} contraseñas están en buen estado. La roseta está cerrada.`;
    return `${n} de ${total} contraseñas necesitan atención. ${n === 1 ? 'Falta 1 arreglo' : `Faltan ${n} arreglos`} para cerrar la roseta.`;
  });

  constructor() {
    const offered = this.draft.take();
    if (offered) this.startAdd({ password: offered });

    effect(() => {
      const f = this.filtro();
      if (f === 'reutilizada' || f === 'debil' || f === 'antigua') this.filter.set(f);
    });
    effect(() => {
      const id = this.abrir();
      if (id && this.vault.state() === 'ready' && this.vault.byId(id)) {
        this.openId.set(id);
        setTimeout(() => document.getElementById(`cred-${id}`)?.scrollIntoView({ block: 'center' }));
      }
    });
  }

  protected setQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected startAdd(initial: Partial<CredentialInput> | null = null): void {
    this.addInitial.set(initial);
    this.error.set('');
    this.adding.set(true);
  }

  protected toggle(id: string): void {
    this.openId.update((cur) => (cur === id ? null : id));
  }

  protected async save(input: CredentialInput): Promise<void> {
    this.busy.set(true);
    this.error.set('');
    try {
      const created = await this.vault.add(input);
      this.adding.set(false);
      this.filter.set('todas');
      this.query.set('');
      this.openId.set(created.id);
      this.clipboard.announce(`${created.service} guardada en la bóveda.`);
    } catch (err) {
      this.error.set(errorMessage(err));
    } finally {
      this.busy.set(false);
    }
  }

  protected async retry(): Promise<void> {
    await this.vault.load().catch(() => undefined);
  }

  protected async seed(): Promise<void> {
    this.seeding.set(true);
    try {
      await this.vault.seedDemo();
    } finally {
      this.seeding.set(false);
    }
  }

  protected onKey(event: KeyboardEvent): void {
    const target = event.target as HTMLElement | null;
    const typing = !!target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
    if (event.key === '/' && !typing) {
      event.preventDefault();
      this.search()?.nativeElement.focus();
    } else if (event.key === 'Escape' && !typing) {
      if (this.adding()) this.adding.set(false);
      else this.openId.set(null);
    }
  }
}
