import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../../../core/api/error-messages';
import { ClipboardService } from '../../../core/clipboard/clipboard.service';
import { estimateStrength, generatePassword } from '../../../core/crypto/strength';
import { CredentialView, Issue, toneOf } from '../../../core/vault/vault.models';
import { VaultStore } from '../../../core/vault/vault.store';
import { Icon } from '../../../shared/icon/icon';
import { PasswordText } from '../../../shared/password-text/password-text';
import { Rosette, rosetteFor } from '../../../shared/rosette/rosette';
import { StrengthMeter } from '../../../shared/strength-meter/strength-meter';
import { formatAge } from '../../vault/credential-row/credential-row';

/** One credential to fix, with the guided change: open the site, generate, copy, save. */
@Component({
  selector: 'app-health-fix',
  imports: [RouterLink, Icon, Rosette, PasswordText, StrengthMeter],
  templateUrl: './health-fix.html',
  styleUrl: './health-fix.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.is-open]': 'open()' },
})
export class HealthFix {
  private readonly vault = inject(VaultStore);
  private readonly clipboard = inject(ClipboardService);

  readonly item = input.required<CredentialView>();
  readonly primary = input.required<Issue>();
  /** Other services sharing this password (reused only). */
  readonly sharedWith = input<string[]>([]);

  protected readonly open = signal(false);
  protected readonly candidate = signal('');
  protected readonly copied = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal('');

  protected readonly shape = computed(() => rosetteFor(this.item().strength.score));
  protected readonly strands = computed(() => Array.from({ length: this.shape().count }, () => toneOf(this.item().issues)));
  protected readonly reason = computed(() => {
    const item = this.item();
    switch (this.primary()) {
      case 'reutilizada':
        return `La misma contraseña que ${listOf(this.sharedWith())}. Si se filtra una, caen todas.`;
      case 'debil':
        return `Solo ${item.strength.bits} bits: se puede adivinar en poco tiempo.`;
      default:
        return `No la cambias desde ${formatAge(item.ageDays)}. Cambiarla limita el daño de filtraciones antiguas.`;
    }
  });
  protected readonly also = computed(() =>
    this.item()
      .issues.filter((i) => i !== this.primary())
      .map((i) => (i === 'debil' ? 'también débil' : i === 'antigua' ? 'también antigua' : 'también reutilizada')),
  );
  protected readonly candidateOk = computed(() => estimateStrength(this.candidate()).bits >= 60);

  protected start(): void {
    this.candidate.set(generatePassword(20));
    this.error.set('');
    this.open.set(true);
  }

  protected regenerate(): void {
    this.candidate.set(generatePassword(20));
    this.copied.set(false);
  }

  protected async copy(): Promise<void> {
    if (await this.clipboard.copy(this.candidate(), `contraseña nueva de ${this.item().service}`)) {
      this.copied.set(true);
    }
  }

  protected async save(): Promise<void> {
    const item = this.item();
    this.busy.set(true);
    this.error.set('');
    try {
      await this.vault.update(item.id, { ...item, password: this.candidate() });
      const left = this.vault.needsAttention();
      this.clipboard.announce(`${item.service} arreglada. ${left ? `Quedan ${left} por arreglar.` : 'La roseta está cerrada.'}`);
    } catch (err) {
      this.error.set(errorMessage(err));
      this.busy.set(false);
    }
  }
}

function listOf(names: string[]): string {
  if (names.length <= 1) return names[0] ?? 'otro servicio';
  return `${names.slice(0, -1).join(', ')} y ${names[names.length - 1]}`;
}
