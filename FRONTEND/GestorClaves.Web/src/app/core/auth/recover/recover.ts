import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../../api/error-messages';
import { normalizeRecoveryCode } from '../../crypto/vault-crypto';
import { Icon } from '../../../shared/icon/icon';
import { RecoveryCode } from '../../../shared/recovery-code/recovery-code';
import { SecretInput } from '../../../shared/secret-input/secret-input';
import { StrengthMeter } from '../../../shared/strength-meter/strength-meter';
import { AuthLayout } from '../auth-layout/auth-layout';
import { MIN_MASTER_BITS, matches, strongEnough } from '../password-rules';
import { SessionService } from '../session.service';

@Component({
  selector: 'app-recover',
  imports: [ReactiveFormsModule, RouterLink, AuthLayout, Icon, SecretInput, StrengthMeter, RecoveryCode],
  templateUrl: './recover.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Recover {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly session = inject(SessionService);

  protected readonly form = this.fb.nonNullable.group({
    email: [this.session.email(), [Validators.required, Validators.email]],
    code: ['', [Validators.required, (c: { value: string }) => (c.value && normalizeRecoveryCode(c.value).length !== 32 ? { length: true } : null)]],
    password: ['', [Validators.required, strongEnough]],
    confirm: ['', [Validators.required]],
  });

  protected readonly password = toSignal(this.form.controls.password.valueChanges, { initialValue: '' });
  protected readonly minBits = MIN_MASTER_BITS;
  protected readonly submitted = signal(false);
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly newCode = signal('');
  protected readonly saved = signal(false);

  constructor() {
    this.form.controls.confirm.addValidators(matches(() => this.form.controls.password.value));
    this.form.controls.password.valueChanges.subscribe(() => this.form.controls.confirm.updateValueAndValidity({ emitEvent: false }));
  }

  protected invalid(name: 'email' | 'code' | 'password' | 'confirm'): boolean {
    return this.submitted() && this.form.controls[name].invalid;
  }

  protected async onSubmit(): Promise<void> {
    this.submitted.set(true);
    this.error.set('');
    if (this.form.invalid || this.busy()) return;
    const { email, code, password } = this.form.getRawValue();
    this.busy.set(true);
    try {
      const next = await this.session.recover(email, code, password);
      await this.session.login(email, password);
      this.form.reset();
      this.newCode.set(next);
    } catch (err) {
      this.error.set(errorMessage(err));
    } finally {
      this.busy.set(false);
    }
  }

  protected finish(): void {
    this.router.navigate(['/boveda']);
  }
}
