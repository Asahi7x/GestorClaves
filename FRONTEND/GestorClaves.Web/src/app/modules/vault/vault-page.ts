import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ClipboardService } from '../../core/clipboard/clipboard.service';
import { Issue } from '../../core/vault/vault.models';
import { NewCredential, VaultStore } from '../../core/vault/vault.store';
import { Icon, IconName } from '../../shared/icon/icon';
import { Rosette } from '../../shared/rosette/rosette';
import { CredentialRow } from './credential-row/credential-row';
import { NewCredentialForm } from './new-credential/new-credential';

type Filter = 'todas' | Issue;

interface NavItem {
  label: string;
  icon: IconName;
  active?: boolean;
}

@Component({
  selector: 'app-vault-page',
  imports: [RouterLink, Icon, Rosette, CredentialRow, NewCredentialForm],
  templateUrl: './vault-page.html',
  styleUrl: './vault-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown)': 'onKey($event)',
    '(document:pointerdown)': 'vault.touch()',
  },
})
export class VaultPage {
  protected readonly vault = inject(VaultStore);
  protected readonly clipboard = inject(ClipboardService);
  private readonly router = inject(Router);
  private readonly search = viewChild<ElementRef<HTMLInputElement>>('search');

  protected readonly nav: NavItem[] = [
    { label: 'Bóveda', icon: 'vault', active: true },
    { label: 'Salud', icon: 'pulse' },
    { label: 'Generador', icon: 'dice' },
    { label: 'Actividad', icon: 'list' },
    { label: 'Ajustes', icon: 'gear' },
  ];

  protected readonly query = signal('');
  protected readonly filter = signal<Filter>('todas');
  protected readonly openId = signal<string | null>(null);
  protected readonly adding = signal(false);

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
      .filter((c) => !q || `${c.service} ${c.username} ${c.url}`.toLocaleLowerCase('es').includes(q));
  });

  protected readonly lobes = computed(() => 4 + Math.round(this.vault.score() / 14));
  protected readonly countdown = computed(() => {
    const s = this.vault.secondsLeft();
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  });
  protected readonly verdict = computed(() => {
    const n = this.vault.needsAttention();
    const total = this.vault.credentials().length;
    if (!n) return `Las ${total} contraseñas están en buen estado. La roseta está cerrada.`;
    return `${n} de ${total} contraseñas necesitan atención. ${n === 1 ? 'Falta 1 arreglo' : `Faltan ${n} arreglos`} para cerrar la roseta.`;
  });

  constructor() {
    effect(() => {
      if (!this.vault.unlocked()) this.router.navigate(['/']);
    });
  }

  protected setQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected toggle(id: string): void {
    this.openId.update((cur) => (cur === id ? null : id));
  }

  protected save(input: NewCredential): void {
    const created = this.vault.add(input);
    this.adding.set(false);
    this.filter.set('todas');
    this.query.set('');
    if (created) {
      this.openId.set(created.id);
      this.clipboard.announcement.set(`${created.service} guardada en la bóveda.`);
    }
  }

  protected lock(): void {
    this.vault.lock();
  }

  protected onKey(event: KeyboardEvent): void {
    this.vault.touch();
    const target = event.target as HTMLElement | null;
    const typing = !!target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);
    if (event.key === '/' && !typing) {
      event.preventDefault();
      this.search()?.nativeElement.focus();
    } else if (event.key === 'Escape') {
      if (this.adding()) this.adding.set(false);
      else this.openId.set(null);
    }
  }
}
