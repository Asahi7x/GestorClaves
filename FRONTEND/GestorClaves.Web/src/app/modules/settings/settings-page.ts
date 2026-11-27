import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { API_CONFIG } from '../../core/api/api.config';
import { errorMessage } from '../../core/api/error-messages';
import { MIN_MASTER_BITS, matches, strongEnough } from '../../core/auth/password-rules';
import { SessionService } from '../../core/auth/session.service';
import { DEFAULT_KDF } from '../../core/crypto/vault-crypto';
import { Icon } from '../../shared/icon/icon';
import { RecoveryCode } from '../../shared/recovery-code/recovery-code';
import { SecretInput } from '../../shared/secret-input/secret-input';
import { StrengthMeter } from '../../shared/strength-meter/strength-meter';

type Status = { kind: 'ok' | 'error'; text: string } | null;

@Component({
  selector: 'app-settings-page',
  imports: [ReactiveFormsModule, Icon, SecretInput, StrengthMeter, RecoveryCode],
  templateUrl: './settings-page.html',
  styleUrl: './settings-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsPage {
  private readonly fb = inject(FormBuilder);
  protected readonly session = inject(SessionService);
  protected readonly apiMode = inject(API_CONFIG).mode;
  protected readonly kdf = DEFAULT_KDF;
  protected readonly minBits = MIN_MASTER_BITS;

  protected readonly lockOptions = [1, 5, 15, 30, 60];
  protected readonly clipboardOptions = [15, 30, 60, 90];

  // Bloqueo y portapapeles
  protected readonly prefs = this.fb.nonNullable.group({
    autoLockMinutes: [this.session.settings().autoLockMinutes],
    clipboardClearSeconds: [this.session.settings().clipboardClearSeconds],
  });
  protected readonly prefsBusy = signal(false);
  protected readonly prefsStatus = signal<Status>(null);

  // Contraseña maestra
  protected readonly pw = this.fb.nonNullable.group({
    current: ['', Validators.required],
    next: ['', [Validators.required, strongEnough]],
    confirm: ['', Validators.required],
  });
  protected readonly nextValue = toSignal(this.pw.controls.next.valueChanges, { initialValue: '' });
  protected readonly pwSubmitted = signal(false);
  protected readonly pwBusy = signal(false);
  protected readonly pwStatus = signal<Status>(null);

  // Código de recuperación
  protected readonly rc = this.fb.nonNullable.group({ password: ['', Validators.required] });
  protected readonly rcSubmitted = signal(false);
  protected readonly rcBusy = signal(false);
  protected readonly rcError = signal('');
  protected readonly newCode = signal('');
  protected readonly codeSaved = signal(false);

  // Eliminar cuenta
  protected readonly del = this.fb.nonNullable.group({
    email: ['', Validators.required],
    password: ['', Validators.required],
  });
  protected readonly delOpen = signal(false);
  protected readonly delSubmitted = signal(false);
  protected readonly delBusy = signal(false);
  protected readonly delError = signal('');

  constructor() {
    this.pw.controls.confirm.addValidators(matches(() => this.pw.controls.next.value));
    this.pw.controls.next.valueChanges.subscribe(() => this.pw.controls.confirm.updateValueAndValidity({ emitEvent: false }));
    this.del.controls.email.addValidators((c) =>
      c.value && c.value.trim().toLowerCase() !== this.session.email().toLowerCase() ? { mismatch: true } : null,
    );
  }

  protected async savePrefs(): Promise<void> {
    this.prefsBusy.set(true);
    this.prefsStatus.set(null);
    try {
      const v = this.prefs.getRawValue();
      await this.session.saveSettings({ autoLockMinutes: Number(v.autoLockMinutes), clipboardClearSeconds: Number(v.clipboardClearSeconds) });
      this.prefsStatus.set({ kind: 'ok', text: 'Guardado. Se aplica desde ahora.' });
    } catch (err) {
      this.prefsStatus.set({ kind: 'error', text: errorMessage(err) });
    } finally {
      this.prefsBusy.set(false);
    }
  }

  protected pwInvalid(name: 'current' | 'next' | 'confirm'): boolean {
    return this.pwSubmitted() && this.pw.controls[name].invalid;
  }

  protected async changePassword(): Promise<void> {
    this.pwSubmitted.set(true);
    this.pwStatus.set(null);
    if (this.pw.invalid || this.pwBusy()) return;
    const { current, next } = this.pw.getRawValue();
    this.pwBusy.set(true);
    try {
      await this.session.changeMasterPassword(current, next);
      this.pw.reset();
      this.pwSubmitted.set(false);
      this.pwStatus.set({ kind: 'ok', text: 'Contraseña maestra cambiada. Úsala la próxima vez que desbloquees.' });
    } catch (err) {
      this.pwStatus.set({
        kind: 'error',
        text: (err as { code?: string }).code === 'invalid_credentials' ? 'La contraseña maestra actual no es correcta.' : errorMessage(err),
      });
    } finally {
      this.pwBusy.set(false);
    }
  }

  protected async rotateCode(): Promise<void> {
    this.rcSubmitted.set(true);
    this.rcError.set('');
    if (this.rc.invalid || this.rcBusy()) return;
    this.rcBusy.set(true);
    try {
      this.newCode.set(await this.session.rotateRecoveryCode(this.rc.getRawValue().password));
      this.codeSaved.set(false);
      this.rc.reset();
      this.rcSubmitted.set(false);
    } catch (err) {
      this.rcError.set(
        (err as { code?: string }).code === 'invalid_credentials' ? 'La contraseña maestra no es correcta.' : errorMessage(err),
      );
    } finally {
      this.rcBusy.set(false);
    }
  }

  protected doneWithCode(): void {
    this.newCode.set('');
  }

  protected delInvalid(name: 'email' | 'password'): boolean {
    return this.delSubmitted() && this.del.controls[name].invalid;
  }

  protected async deleteAccount(): Promise<void> {
    this.delSubmitted.set(true);
    this.delError.set('');
    if (this.del.invalid || this.delBusy()) return;
    this.delBusy.set(true);
    try {
      await this.session.deleteAccount(this.del.getRawValue().password);
    } catch (err) {
      this.delError.set(
        (err as { code?: string }).code === 'invalid_credentials' ? 'La contraseña maestra no es correcta.' : errorMessage(err),
      );
      this.delBusy.set(false);
    }
  }
}
