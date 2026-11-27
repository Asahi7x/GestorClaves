import { ChangeDetectionStrategy, Component, computed, inject, input, output, signal } from '@angular/core';
import { ClipboardService } from '../../../core/clipboard/clipboard.service';
import { LEVEL_LABEL } from '../../../core/crypto/strength';
import { CredentialView, ISSUE_LABEL, Issue, toneOf } from '../../../core/vault/vault.models';
import { Icon } from '../../../shared/icon/icon';
import { Rosette, rosetteFor } from '../../../shared/rosette/rosette';

const COPIED_MS = 1800;

type PwChar = { c: string; kind: 'l' | 'd' | 's' };

@Component({
  selector: 'app-credential-row',
  imports: [Rosette, Icon],
  templateUrl: './credential-row.html',
  styleUrl: './credential-row.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.is-open]': 'open()',
    '[class.is-critical]': 'tone() === "critico"',
  },
})
export class CredentialRow {
  private readonly clipboard = inject(ClipboardService);

  readonly item = input.required<CredentialView>();
  readonly open = input(false);
  readonly toggle = output<void>();

  protected readonly revealed = signal(false);
  protected readonly copied = signal<'password' | 'user' | null>(null);
  private copiedTimer: ReturnType<typeof setTimeout> | null = null;

  protected readonly tone = computed(() => toneOf(this.item().issues));
  protected readonly shape = computed(() => rosetteFor(this.item().strength.score));
  protected readonly strands = computed(() => Array.from({ length: this.shape().count }, () => this.tone()));
  protected readonly levelLabel = computed(() => LEVEL_LABEL[this.item().strength.level]);
  protected readonly issueLabels = computed(() => this.item().issues.map((i: Issue) => ({ id: i, label: ISSUE_LABEL[i] })));
  protected readonly age = computed(() => formatAge(this.item().ageDays));
  protected readonly chars = computed<PwChar[]>(() =>
    [...this.item().password].map((c) => ({ c, kind: /[0-9]/.test(c) ? 'd' : /[a-zA-Z]/.test(c) ? 'l' : 's' })),
  );
  protected readonly panelId = computed(() => `detail-${this.item().id}`);

  protected async copy(kind: 'password' | 'user', event: Event): Promise<void> {
    event.stopPropagation();
    const item = this.item();
    const ok = await this.clipboard.copy(
      kind === 'password' ? item.password : item.username,
      kind === 'password' ? `contraseña de ${item.service}` : `usuario de ${item.service}`,
    );
    if (!ok) return;
    this.copied.set(kind);
    if (this.copiedTimer) clearTimeout(this.copiedTimer);
    this.copiedTimer = setTimeout(() => this.copied.set(null), COPIED_MS);
  }
}

function formatAge(days: number): string {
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
