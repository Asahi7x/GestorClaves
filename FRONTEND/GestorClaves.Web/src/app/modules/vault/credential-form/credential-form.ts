import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { generatePassword } from '../../../core/crypto/strength';
import { CredentialInput } from '../../../core/vault/vault.models';
import { Icon } from '../../../shared/icon/icon';
import { StrengthMeter } from '../../../shared/strength-meter/strength-meter';

/** Create or edit a credential. Used inline: at the top of the vault, or inside an open row. */
@Component({
  selector: 'app-credential-form',
  imports: [ReactiveFormsModule, Icon, StrengthMeter],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './credential-form.css',
  templateUrl: './credential-form.html',
})
export class CredentialForm implements AfterViewInit {
  private readonly fb = inject(FormBuilder);
  private readonly first = viewChild.required<ElementRef<HTMLInputElement>>('first');

  readonly initial = input<Partial<CredentialInput> | null>(null);
  readonly heading = input('Nueva credencial');
  readonly submitLabel = input('Guardar credencial');
  readonly busy = input(false);
  readonly error = input('');
  /** Prefix for element ids, so several forms can coexist. */
  readonly idPrefix = input('nc');
  readonly compact = input(false);

  readonly saved = output<CredentialInput>();
  readonly cancel = output<void>();

  protected readonly form = this.fb.nonNullable.group({
    service: ['', Validators.required],
    username: ['', Validators.required],
    password: ['', Validators.required],
    url: [''],
    notes: [''],
  });

  private readonly submitted = signal(false);
  protected readonly password = toSignal(this.form.controls.password.valueChanges, { initialValue: '' });
  protected readonly showPassword = signal(false);

  ngAfterViewInit(): void {
    const init = this.initial();
    if (init) {
      this.form.patchValue(init);
      if (init.password && !init.service) this.showPassword.set(true);
    }
    this.first().nativeElement.focus();
  }

  protected id(name: string): string {
    return `${this.idPrefix()}-${name}`;
  }

  protected bad(name: 'service' | 'username' | 'password'): boolean {
    return this.submitted() && this.form.controls[name].invalid;
  }

  protected generate(): void {
    this.form.controls.password.setValue(generatePassword(20));
    this.showPassword.set(true);
  }

  protected submit(): void {
    this.submitted.set(true);
    if (this.form.invalid || this.busy()) return;
    this.saved.emit(this.form.getRawValue());
  }
}
