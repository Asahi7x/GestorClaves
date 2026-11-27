import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { VaultStore } from '../../vault/vault.store';
import { Rosette } from '../../../shared/rosette/rosette';
import { Icon } from '../../../shared/icon/icon';
import { Tone } from '../../vault/vault.models';

const UNLOCK_ANIMATION_MS = 1250;

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, Rosette, Icon],
  templateUrl: './login.html',
  styleUrl: './login.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Login {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly vault = inject(VaultStore);

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  protected readonly submitted = signal(false);
  protected readonly showPassword = signal(false);
  protected readonly showRecovery = signal(false);
  protected readonly unlocking = signal(false);
  protected readonly strands: Tone[] = Array.from({ length: 12 }, () => 'ok');

  protected invalid(name: 'email' | 'password'): boolean {
    return this.submitted() && this.form.controls[name].invalid;
  }

  protected onSubmit(): void {
    this.submitted.set(true);
    if (this.form.invalid || this.unlocking()) return;

    this.vault.unlock();
    this.form.reset();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      this.router.navigate(['/boveda']);
      return;
    }
    this.unlocking.set(true);
    setTimeout(() => this.router.navigate(['/boveda']), UNLOCK_ANIMATION_MS);
  }
}
