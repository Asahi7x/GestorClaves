import { Injectable, computed, inject, signal } from '@angular/core';
import { ApiError, RecoveryKeys, Settings } from '../api/api.models';
import { VaultApi } from '../api/vault-api';
import { wipe } from '../crypto/encoding';
import {
  KdfParams,
  deriveKeys,
  newKdfParams,
  newRawVaultKey,
  newRecoveryCode,
  normalizeRecoveryCode,
  unwrapRawVaultKey,
  unwrapVaultKey,
  wrapVaultKey,
} from '../crypto/vault-crypto';

const LAST_EMAIL_KEY = 'gestorclaves.last-email';
export const DEFAULT_SETTINGS: Settings = { autoLockMinutes: 5, clipboardClearSeconds: 30 };

/**
 * Owns the unlocked state: the vault key (a non-extractable CryptoKey held
 * only in memory), account flows, and the inactivity auto-lock.
 * Locking drops the key; everything decrypted is cleared by its owners.
 */
@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly api = inject(VaultApi);
  private readonly key = signal<CryptoKey | null>(null);
  private kdf: KdfParams | null = null;
  /** Ciphertext only; kept so the password can be re-checked locally. */
  private protectedVaultKey: string | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;

  readonly email = signal<string>(readLastEmail());
  readonly settings = signal<Settings>(DEFAULT_SETTINGS);
  readonly unlocked = computed(() => this.key() !== null);
  readonly secondsLeft = signal(DEFAULT_SETTINGS.autoLockMinutes * 60);
  /** Why the vault was last locked, for the unlock screen. */
  readonly lockReason = signal<'manual' | 'inactividad' | 'sesion' | null>(null);

  vaultKey(): CryptoKey {
    const k = this.key();
    if (!k) throw new ApiError('unauthorized', 'La bóveda está bloqueada.');
    return k;
  }

  /** Creates the account and returns the recovery code the user must save. */
  async register(email: string, masterPassword: string): Promise<string> {
    const kdf = newKdfParams();
    const master = await deriveKeys(masterPassword, kdf);
    const raw = newRawVaultKey();
    try {
      const { code, recovery } = await this.buildRecovery(raw);
      await this.api.register({
        email: email.trim(),
        kdf,
        authHash: master.authHash,
        protectedVaultKey: await wrapVaultKey(raw, master.wrappingKey),
        recovery,
      });
      return code;
    } finally {
      wipe(raw);
    }
  }

  async login(email: string, masterPassword: string): Promise<void> {
    const { kdf } = await this.api.prelogin(email.trim());
    const derived = await deriveKeys(masterPassword, kdf);
    const res = await this.api.login({ email: email.trim(), authHash: derived.authHash });
    const vaultKey = await unwrapVaultKey(res.protectedVaultKey, derived.wrappingKey);
    this.kdf = res.kdf;
    this.protectedVaultKey = res.protectedVaultKey;
    this.email.set(email.trim());
    rememberEmail(email.trim());
    this.settings.set(res.settings);
    this.key.set(vaultKey);
    this.lockReason.set(null);
    this.touch();
    this.startTimer();
  }

  /** Uses the recovery code to set a new master password. Returns the replacement recovery code. */
  async recover(email: string, recoveryCode: string, newMasterPassword: string): Promise<string> {
    const { kdf: recoveryKdf } = await this.api.recoveryPrelogin(email.trim());
    const recoveryKeys = await deriveKeys(normalizeRecoveryCode(recoveryCode), recoveryKdf);
    const challenge = await this.api.recoveryChallenge({ email: email.trim(), recoveryAuthHash: recoveryKeys.authHash });
    const raw = await unwrapRawVaultKey(challenge.protectedVaultKey, recoveryKeys.wrappingKey);
    try {
      const kdf = newKdfParams();
      const master = await deriveKeys(newMasterPassword, kdf);
      const { code, recovery } = await this.buildRecovery(raw);
      await this.api.completeRecovery({
        recoveryToken: challenge.recoveryToken,
        kdf,
        authHash: master.authHash,
        protectedVaultKey: await wrapVaultKey(raw, master.wrappingKey),
        recovery,
      });
      return code;
    } finally {
      wipe(raw);
    }
  }

  async changeMasterPassword(current: string, next: string): Promise<void> {
    const { raw, authHash } = await this.unwrapWithPassword(current);
    try {
      const kdf = newKdfParams();
      const master = await deriveKeys(next, kdf);
      const protectedVaultKey = await wrapVaultKey(raw, master.wrappingKey);
      await this.api.changeMasterPassword({ currentAuthHash: authHash, kdf, authHash: master.authHash, protectedVaultKey });
      this.kdf = kdf;
      this.protectedVaultKey = protectedVaultKey;
    } finally {
      wipe(raw);
    }
  }

  async rotateRecoveryCode(masterPassword: string): Promise<string> {
    const { raw, authHash } = await this.unwrapWithPassword(masterPassword);
    try {
      const { code, recovery } = await this.buildRecovery(raw);
      await this.api.rotateRecovery({ authHash, recovery });
      return code;
    } finally {
      wipe(raw);
    }
  }

  async deleteAccount(masterPassword: string): Promise<void> {
    const derived = await deriveKeys(masterPassword, this.requireKdf());
    await this.api.deleteAccount({ authHash: derived.authHash });
    forgetEmail();
    this.email.set('');
    this.lock('manual');
  }

  async saveSettings(next: Settings): Promise<void> {
    this.settings.set(await this.api.updateSettings(next));
    this.touch();
  }

  lock(reason: 'manual' | 'inactividad' | 'sesion' = 'manual'): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
    this.key.set(null);
    this.kdf = null;
    this.protectedVaultKey = null;
    this.lockReason.set(reason);
    this.api.logout().catch(() => undefined);
  }

  /** Resets the inactivity countdown. */
  touch(): void {
    this.secondsLeft.set(this.settings().autoLockMinutes * 60);
  }

  private startTimer(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = setInterval(() => {
      const next = this.secondsLeft() - 1;
      if (next <= 0) this.lock('inactividad');
      else this.secondsLeft.set(next);
    }, 1000);
  }

  private requireKdf(): KdfParams {
    if (!this.kdf) throw new ApiError('unauthorized', 'La bóveda está bloqueada.');
    return this.kdf;
  }

  /**
   * Re-derives from the master password to get the raw vault key for re-wrapping.
   * A wrong password fails AES-GCM authentication, so it is caught locally;
   * the server still checks the auth hash on the request that follows.
   */
  private async unwrapWithPassword(masterPassword: string): Promise<{ raw: Uint8Array<ArrayBuffer>; authHash: string }> {
    if (!this.protectedVaultKey) throw new ApiError('unauthorized', 'La bóveda está bloqueada.');
    const derived = await deriveKeys(masterPassword, this.requireKdf());
    try {
      const raw = await unwrapRawVaultKey(this.protectedVaultKey, derived.wrappingKey);
      return { raw, authHash: derived.authHash };
    } catch {
      throw new ApiError('invalid_credentials');
    }
  }

  private async buildRecovery(raw: Uint8Array<ArrayBuffer>): Promise<{ code: string; recovery: RecoveryKeys }> {
    const code = newRecoveryCode();
    const kdf = newKdfParams();
    const keys = await deriveKeys(normalizeRecoveryCode(code), kdf);
    return { code, recovery: { kdf, authHash: keys.authHash, protectedVaultKey: await wrapVaultKey(raw, keys.wrappingKey) } };
  }
}

function readLastEmail(): string {
  try {
    return localStorage.getItem(LAST_EMAIL_KEY) ?? '';
  } catch {
    return '';
  }
}

function rememberEmail(email: string): void {
  try {
    localStorage.setItem(LAST_EMAIL_KEY, email);
  } catch {
    /* per-device convenience only */
  }
}

function forgetEmail(): void {
  try {
    localStorage.removeItem(LAST_EMAIL_KEY);
  } catch {
    /* ignore */
  }
}
