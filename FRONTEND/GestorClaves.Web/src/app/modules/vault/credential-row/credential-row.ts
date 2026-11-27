import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { ActivityStore } from '../../../core/activity/activity.store';
import { errorMessage } from '../../../core/api/error-messages';
import { ClipboardService } from '../../../core/clipboard/clipboard.service';
import { LEVEL_LABEL } from '../../../core/crypto/strength';
import { CredentialInput, CredentialView, ISSUE_LABEL, Issue, toneOf } from '../../../core/vault/vault.models';
import { VaultStore } from '../../../core/vault/vault.store';
import { Icon } from '../../../shared/icon/icon';
import { PasswordText } from '../../../shared/password-text/password-text';
import { Rosette, rosetteFor } from '../../../shared/rosette/rosette';
import { CredentialForm } from '../credential-form/credential-form';

const COPIED_MS = 1800;

@Component({
  selector: 'app-credential-row',
  imports: [Rosette, Icon, CredentialForm, PasswordText],
  templateUrl: './credential-row.html',
  styleUrl: './credential-row.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.is-open]': 'open()',
    '[attr.id]': '"cred-" + item().id',
  },
})
export class CredentialRow {
  private readonly clipboard = inject(ClipboardService);
  private readonly activity = inject(ActivityStore);
  private readonly vault = inject(VaultStore);

  readonly item = input.required<CredentialView>();
  readonly open = input(false);
  readonly toggle = output<void>();
  readonly removed = output<string>();

  protected readonly mode = signal<'view' | 'edit' | 'delete'>('view');
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly revealed = signal(false);
  protected readonly copied = signal<'password' | 'user' | null>(null);
  private copiedTimer: ReturnType<typeof setTimeout> | null = null;

  protected readonly tone = computed(() => toneOf(this.item().issues));
  protected readonly shape = computed(() => rosetteFor(this.item().strength.score));
  protected readonly strands = computed(() => Array.from({ length: this.shape().count }, () => this.tone()));
  protected readonly levelLabel = computed(() => LEVEL_LABEL[this.item().strength.level]);
  protected readonly issueLabels = computed(() => this.item().issues.map((i: Issue) => ({ id: i, label: ISSUE_LABEL[i] })));
  protected readonly age = computed(() => formatAge(this.item().ageDays));
  protected readonly panelId = computed(() => `detail-${this.item().id}`);

  protected onToggle(): void {
    if (this.open()) {
      this.mode.set('view');
      this.revealed.set(false);
      this.error.set('');
    }
    this.toggle.emit();
  }

  protected async copy(kind: 'password' | 'user', event: Event): Promise<void> {
    event.stopPropagation();
    const item = this.item();
    const ok = await this.clipboard.copy(
      kind === 'password' ? item.password : item.username,
      kind === 'password' ? `contraseña de ${item.service}` : `usuario de ${item.service}`,
      kind === 'password',
    );
    if (!ok) return;
    if (kind === 'password') this.activity.log({ type: 'password_copied', itemId: item.id });
    this.copied.set(kind);
    if (this.copiedTimer) clearTimeout(this.copiedTimer);
    this.copiedTimer = setTimeout(() => this.copied.set(null), COPIED_MS);
  }

  protected toggleReveal(): void {
    const next = !this.revealed();
    this.revealed.set(next);
    if (next) this.activity.log({ type: 'password_revealed', itemId: this.item().id });
  }

  protected async saveEdit(input: CredentialInput): Promise<void> {
    this.busy.set(true);
    this.error.set('');
    try {
      await this.vault.update(this.item().id, input);
      this.mode.set('view');
      this.clipboard.announce(`${input.service} actualizada.`);
    } catch (err) {
      this.error.set(errorMessage(err));
    } finally {
      this.busy.set(false);
    }
  }

  protected async confirmDelete(): Promise<void> {
    const { id, service } = this.item();
    this.busy.set(true);
    this.error.set('');
    try {
      await this.vault.remove(id);
      this.clipboard.announce(`${service} eliminada de la bóveda.`);
      this.removed.emit(id);
    } catch (err) {
      this.error.set(errorMessage(err));
      this.busy.set(false);
    }
  }
}

export function formatAge(days: number): string {
  if (days < 1) return 'hoy';
  if (days === 1) return 'ayer';
  if (days < 31) return `hace ${days} días`;
  if (days < 365) {
    const months = Math.max(1, Math.round(days / 30));
    return `hace ${months} ${months === 1 ? 'mes' : 'meses'}`;
  }
  const years = Math.floor(days / 365);
  return `hace ${years} ${years === 1 ? 'año' : 'años'}`;
}
