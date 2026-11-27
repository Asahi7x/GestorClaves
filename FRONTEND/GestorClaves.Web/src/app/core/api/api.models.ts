import { KdfParams } from '../crypto/vault-crypto';

/** Contract with the .NET backend. Mirrors API.md at the repository root. */

export interface PreloginResponse {
  kdf: KdfParams;
}

export interface RecoveryKeys {
  kdf: KdfParams;
  authHash: string;
  protectedVaultKey: string;
}

export interface RegisterRequest {
  email: string;
  kdf: KdfParams;
  authHash: string;
  protectedVaultKey: string;
  recovery: RecoveryKeys;
}

export interface LoginRequest {
  email: string;
  authHash: string;
}

export interface Settings {
  autoLockMinutes: number;
  clipboardClearSeconds: number;
}

export interface LoginResponse {
  accessToken: string;
  /** Seconds until the access token expires. */
  expiresIn: number;
  protectedVaultKey: string;
  kdf: KdfParams;
  settings: Settings;
}

export interface RecoveryPreloginResponse {
  kdf: KdfParams;
}

export interface RecoveryChallengeRequest {
  email: string;
  recoveryAuthHash: string;
}

export interface RecoveryChallengeResponse {
  /** Short-lived token that authorizes `completeRecovery`. */
  recoveryToken: string;
  protectedVaultKey: string;
}

export interface CompleteRecoveryRequest {
  recoveryToken: string;
  kdf: KdfParams;
  authHash: string;
  protectedVaultKey: string;
  /** The used code is burned: a new one replaces it. */
  recovery: RecoveryKeys;
}

export interface ChangeMasterPasswordRequest {
  currentAuthHash: string;
  kdf: KdfParams;
  authHash: string;
  protectedVaultKey: string;
}

export interface RotateRecoveryRequest {
  authHash: string;
  recovery: RecoveryKeys;
}

export interface DeleteAccountRequest {
  authHash: string;
}

/** An item as the server stores it: opaque ciphertext plus the minimum metadata. */
export interface VaultItemDto {
  id: string;
  /** Increments on every write; used for optimistic concurrency. */
  revision: number;
  data: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateItemRequest {
  id: string;
  data: string;
}

export interface UpdateItemRequest {
  data: string;
  /** The revision the client edited; the server rejects stale writes with 409. */
  revision: number;
}

export type ActivityType =
  | 'login'
  | 'login_failed'
  | 'item_created'
  | 'item_updated'
  | 'item_deleted'
  | 'password_copied'
  | 'password_revealed'
  | 'master_password_changed'
  | 'recovery_code_rotated'
  | 'account_recovered';

export interface ActivityDto {
  id: string;
  type: ActivityType;
  /** Only an id: the server never knows the item's name. */
  itemId: string | null;
  at: string;
  /** Short device description derived from the User-Agent. */
  device: string;
}

export interface LogEventRequest {
  type: Extract<ActivityType, 'password_copied' | 'password_revealed'>;
  itemId: string;
}

export type ApiErrorCode =
  | 'invalid_credentials'
  | 'email_taken'
  | 'invalid_recovery'
  | 'conflict'
  | 'not_found'
  | 'unauthorized'
  | 'rate_limited'
  | 'network'
  | 'unknown';

export class ApiError extends Error {
  constructor(
    readonly code: ApiErrorCode,
    message?: string,
  ) {
    super(message ?? code);
  }
}
