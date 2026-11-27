import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { API_CONFIG } from '../../api/api.config';
import { errorMessage } from '../../api/error-messages';
import { Icon } from '../../../shared/icon/icon';
import { SecretInput } from '../../../shared/secret-input/secret-input';
import { AuthLayout } from '../auth-layout/auth-layout';
import { SessionService } from '../session.service';

const UNLOCK_ANIMATION_MS = 1100;

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, AuthLayout, Icon, SecretInput],
  templateUrl: './login.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly session = inject(SessionService);
  protected readonly demo = inject(API_CONFIG).mode === 'demo';

  protected readonly form = this.fb.nonNullable.group({
    email: [this.session.email(), [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  protected readonly submitted = signal(false);
  protected readonly busy = signal(false);
  protected readonly unlocking = signal(false);
  protected readonly error = signal('');
  protected readonly notice = computed(() => {
    switch (this.session.lockReason()) {
      case 'inactividad':
        return 'La bóveda se bloqueó por inactividad. Desbloquéala para seguir.';
      case 'sesion':
        return 'Tu sesión terminó. Desbloquea la bóveda otra vez.';
      default:
        return '';
    }
  });

  protected invalid(name: 'email' | 'password'): boolean {
    return this.submitted() && this.form.controls[name].invalid;
  }

  protected async onSubmit(): Promise<void> {
    this.submitted.set(true);
    this.error.set('');
    if (this.form.invalid || this.busy()) return;
    const { email, password } = this.form.getRawValue();
    this.busy.set(true);
    try {
      await this.session.login(email, password);
    } catch (err) {
      this.error.set(errorMessage(err));
      this.busy.set(false);
      return;
    }
    this.form.controls.password.reset('');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.router.navigate(['/boveda']);
      return;
    }
    this.unlocking.set(true);
    setTimeout(() => this.router.navigate(['/boveda']), UNLOCK_ANIMATION_MS);
  }
}
