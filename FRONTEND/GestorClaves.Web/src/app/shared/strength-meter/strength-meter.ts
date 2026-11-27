import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { LEVEL_LABEL, estimateStrength } from '../../core/crypto/strength';
import { Tone } from '../../core/vault/vault.models';
import { Rosette, rosetteFor } from '../rosette/rosette';

/** Live strength readout: a small rosette plus the level in words and bits. */
@Component({
  selector: 'app-strength-meter',
  imports: [Rosette],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-rosette [strands]="strands()" [lobes]="shape().lobes" [bands]="shape().bands" [size]="size()" />
    @if (password()) {
      <span>
        <strong>{{ label() }}</strong> · <span class="data">{{ strength().bits }} bits</span>
        @if (requirement() && !meets()) {
          <span class="need"> · {{ requirement() }}</span>
        }
      </span>
    } @else {
      <span>{{ emptyText() }}</span>
    }
  `,
  styles: `
    :host { display: flex; align-items: center; gap: 10px; color: var(--ink-soft); font-size: 0.875rem; }
    strong { color: var(--ink); }
    .need { color: var(--burgundy-ink); }
  `,
})
export class StrengthMeter {
  readonly password = input('');
  readonly size = input(28);
  readonly emptyText = input('Escribe una contraseña para medir su fuerza.');
  /** Minimum bits to pass; 0 means no requirement. */
  readonly minBits = input(0);
  readonly requirement = input('');

  protected readonly strength = computed(() => estimateStrength(this.password()));
  protected readonly label = computed(() => LEVEL_LABEL[this.strength().level]);
  protected readonly shape = computed(() => rosetteFor(this.strength().score));
  protected readonly meets = computed(() => this.strength().bits >= this.minBits());
  protected readonly strands = computed<Tone[]>(() =>
    Array.from({ length: this.shape().count }, () => (this.password() && this.strength().level === 'debil' ? 'critico' : 'ok')),
  );
}
