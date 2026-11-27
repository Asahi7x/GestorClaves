import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SessionService } from '../../core/auth/session.service';
import { ClipboardService } from '../../core/clipboard/clipboard.service';
import { VaultStore } from '../../core/vault/vault.store';
import { Icon, IconName } from '../../shared/icon/icon';

interface NavItem {
  label: string;
  icon: IconName;
  path: string;
}

/** Intaglio rail on desktop; top bar and bottom tabs on phones. Owns inactivity tracking. */
@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Icon],
  templateUrl: './app-shell.html',
  styleUrl: './app-shell.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:pointerdown)': 'session.touch()',
    '(document:keydown)': 'session.touch()',
  },
})
export class AppShell {
  protected readonly session = inject(SessionService);
  protected readonly vault = inject(VaultStore);
  protected readonly clipboard = inject(ClipboardService);
  private readonly router = inject(Router);

  protected readonly micro = 'GESTORCLAVES · BÓVEDA PERSONAL · '.repeat(6);
  protected readonly nav: NavItem[] = [
    { label: 'Bóveda', icon: 'vault', path: '/boveda' },
    { label: 'Salud', icon: 'pulse', path: '/salud' },
    { label: 'Generador', icon: 'dice', path: '/generador' },
    { label: 'Actividad', icon: 'list', path: '/actividad' },
    { label: 'Ajustes', icon: 'gear', path: '/ajustes' },
  ];

  protected readonly countdown = computed(() => {
    const s = this.session.secondsLeft();
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  });

  constructor() {
    effect(() => {
      if (!this.session.unlocked()) this.router.navigate(['/']);
    });
    if (this.vault.state() === 'idle') this.vault.load().catch(() => undefined);
  }

  protected lock(): void {
    this.session.lock('manual');
  }
}
