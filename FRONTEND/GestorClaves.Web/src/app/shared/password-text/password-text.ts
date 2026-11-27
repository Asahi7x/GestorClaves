import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

type Kind = 'l' | 'd' | 's';

/** A password set in the data face, digits in steel and symbols in burgundy, so look-alikes never mix. */
@Component({
  selector: 'app-password-text',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `@for (ch of chars(); track $index) {<span [class]="'k-' + ch.kind">{{ ch.c }}</span>}`,
  styles: `:host { font-family: var(--font-data); letter-spacing: 0.06em; overflow-wrap: anywhere; }`,
})
export class PasswordText {
  readonly value = input.required<string>();
  protected readonly chars = computed(() =>
    [...this.value()].map((c) => ({ c, kind: (/[0-9]/.test(c) ? 'd' : /\p{L}/u.test(c) ? 'l' : 's') as Kind })),
  );
}
