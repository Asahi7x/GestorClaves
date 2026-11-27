import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ClipboardService } from '../../core/clipboard/clipboard.service';
import { DEFAULT_GENERATOR, GeneratorOptions, LEVEL_LABEL, estimateStrength, generatePassword } from '../../core/crypto/strength';
import { DraftService } from '../../core/vault/draft.service';
import { Tone } from '../../core/vault/vault.models';
import { Icon } from '../../shared/icon/icon';
import { PasswordText } from '../../shared/password-text/password-text';
import { Rosette, rosetteFor } from '../../shared/rosette/rosette';

type SetKey = 'upper' | 'lower' | 'digits' | 'symbols';

@Component({
  selector: 'app-generator-page',
  imports: [ReactiveFormsModule, Icon, Rosette, PasswordText],
  templateUrl: './generator-page.html',
  styleUrl: './generator-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GeneratorPage {
  private readonly fb = inject(FormBuilder);
  private readonly clipboard = inject(ClipboardService);
  private readonly draft = inject(DraftService);
  private readonly router = inject(Router);

  protected readonly sets: { key: SetKey; label: string; sample: string }[] = [
    { key: 'upper', label: 'Mayúsculas', sample: 'A–Z' },
    { key: 'lower', label: 'Minúsculas', sample: 'a–z' },
    { key: 'digits', label: 'Números', sample: '0–9' },
    { key: 'symbols', label: 'Símbolos', sample: '!#$%&*' },
  ];

  protected readonly form = this.fb.nonNullable.group({ ...DEFAULT_GENERATOR });
  private readonly options = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });

  protected readonly password = signal(generatePassword(this.form.getRawValue()));
  protected readonly copied = signal(false);
  protected readonly strength = computed(() => estimateStrength(this.password()));
  protected readonly level = computed(() => LEVEL_LABEL[this.strength().level]);
  protected readonly shape = computed(() => {
    const s = rosetteFor(this.strength().score);
    return { ...s, count: s.count + 2, bands: this.strength().score >= 60 ? 2 : 1 };
  });
  protected readonly strands = computed<Tone[]>(() =>
    Array.from({ length: this.shape().count }, () => (this.strength().level === 'debil' ? 'critico' : 'ok')),
  );
  protected readonly noneSelected = computed(() => {
    const o = this.options() as Partial<GeneratorOptions>;
    return !o.upper && !o.lower && !o.digits && !o.symbols;
  });
  protected readonly length = computed(() => (this.options() as Partial<GeneratorOptions>).length ?? DEFAULT_GENERATOR.length);

  constructor() {
    this.form.valueChanges.subscribe(() => this.regenerate());
  }

  protected regenerate(): void {
    this.password.set(generatePassword(this.form.getRawValue()));
    this.copied.set(false);
  }

  protected async copy(): Promise<void> {
    if (await this.clipboard.copy(this.password(), 'contraseña generada')) this.copied.set(true);
  }

  protected saveToVault(): void {
    this.draft.offer(this.password());
    this.router.navigate(['/boveda']);
  }
}
