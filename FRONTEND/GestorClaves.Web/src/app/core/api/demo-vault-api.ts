import { Injectable } from '@angular/core';
import { fromBase64, randomBytes, toBase64, utf8 } from '../crypto/encoding';
import { DEFAULT_KDF, KdfParams, sameSecret } from '../crypto/vault-crypto';
import {
  ActivityDto,
  ActivityType,
  ApiError,
  ChangeMasterPasswordRequest,
  CompleteRecoveryRequest,
  CreateItemRequest,
  DeleteAccountRequest,
  LogEventRequest,
  LoginRequest,
  LoginResponse,
  PreloginResponse,
  RecoveryChallengeRequest,
  RecoveryChallengeResponse,
  RecoveryKeys,
  RecoveryPreloginResponse,
  RegisterRequest,
  RotateRecoveryRequest,
  Settings,
  UpdateItemRequest,
  VaultItemDto,
} from './api.models';
import { VaultApi } from './vault-api';

const STORAGE_KEY = 'gestorclaves.demo-server.v1';
const DEFAULT_SETTINGS: Settings = { autoLockMinutes: 5, clipboardClearSeconds: 30 };
const MAX_ACTIVITY = 200;

interface Verifier {
  salt: string;
  hash: string;
}

interface StoredRecovery {
  kdf: KdfParams;
  verifier: Verifier;
  protectedVaultKey: string;
}

interface DemoUser {
  email: string;
  kdf: KdfParams;
  verifier: Verifier;
  protectedVaultKey: string;
  recovery: StoredRecovery;
  items: VaultItemDto[];
  activity: ActivityDto[];
  settings: Settings;
}

type Db = Record<string, DemoUser>;

/**
 * Stand-in for the .NET API that lives in this browser's localStorage.
 * It behaves like the real server should: it stores only ciphertext and
 * re-hashes every auth hash it receives. Nothing here leaves the device.
 */
@Injectable()
export class DemoVaultApi extends VaultApi {
  private session: string | null = null;
  private readonly recoveryTokens = new Map<string, string>();

  async prelogin(email: string): Promise<PreloginResponse> {
    await tick();
    const user = this.db()[key(email)];
    // Unknown emails get stable fake parameters, so the answer never reveals who has an account.
    return { kdf: user?.kdf ?? (await fakeKdf(email)) };
  }

  async register(req: RegisterRequest): Promise<void> {
    await tick();
    const db = this.db();
    if (db[key(req.email)]) throw new ApiError('email_taken');
    db[key(req.email)] = {
      email: req.email.trim(),
      kdf: req.kdf,
      verifier: await makeVerifier(req.authHash),
      protectedVaultKey: req.protectedVaultKey,
      recovery: await storeRecovery(req.recovery),
      items: [],
      activity: [],
      settings: { ...DEFAULT_SETTINGS },
    };
    this.save(db);
  }

  async login(req: LoginRequest): Promise<LoginResponse> {
    await tick(260);
    const db = this.db();
    const user = db[key(req.email)];
    if (!user || !(await checkVerifier(user.verifier, req.authHash))) {
      if (user) this.record(user, 'login_failed');
      this.save(db);
      throw new ApiError('invalid_credentials');
    }
    this.session = key(req.email);
    this.record(user, 'login');
    this.save(db);
    return {
      accessToken: toBase64(randomBytes(24)),
      expiresIn: 900,
      protectedVaultKey: user.protectedVaultKey,
      kdf: user.kdf,
      settings: user.settings,
    };
  }

  async logout(): Promise<void> {
    this.session = null;
  }

  async recoveryPrelogin(email: string): Promise<RecoveryPreloginResponse> {
    await tick();
    const user = this.db()[key(email)];
    return { kdf: user?.recovery.kdf ?? (await fakeKdf(`recovery:${email}`)) };
  }

  async recoveryChallenge(req: RecoveryChallengeRequest): Promise<RecoveryChallengeResponse> {
    await tick(260);
    const user = this.db()[key(req.email)];
    if (!user || !(await checkVerifier(user.recovery.verifier, req.recoveryAuthHash))) {
      throw new ApiError('invalid_recovery');
    }
    const token = toBase64(randomBytes(24));
    this.recoveryTokens.set(token, key(req.email));
    return { recoveryToken: token, protectedVaultKey: user.recovery.protectedVaultKey };
  }

  async completeRecovery(req: CompleteRecoveryRequest): Promise<void> {
    await tick();
    const email = this.recoveryTokens.get(req.recoveryToken);
    if (!email) throw new ApiError('invalid_recovery');
    this.recoveryTokens.delete(req.recoveryToken);
    const db = this.db();
    const user = db[email];
    user.kdf = req.kdf;
    user.verifier = await makeVerifier(req.authHash);
    user.protectedVaultKey = req.protectedVaultKey;
    user.recovery = await storeRecovery(req.recovery);
    this.record(user, 'account_recovered');
    this.save(db);
  }

  async changeMasterPassword(req: ChangeMasterPasswordRequest): Promise<void> {
    await tick();
    const { db, user } = this.current();
    if (!(await checkVerifier(user.verifier, req.currentAuthHash))) throw new ApiError('invalid_credentials');
    user.kdf = req.kdf;
    user.verifier = await makeVerifier(req.authHash);
    user.protectedVaultKey = req.protectedVaultKey;
    this.record(user, 'master_password_changed');
    this.save(db);
  }

  async rotateRecovery(req: RotateRecoveryRequest): Promise<void> {
    await tick();
    const { db, user } = this.current();
    if (!(await checkVerifier(user.verifier, req.authHash))) throw new ApiError('invalid_credentials');
    user.recovery = await storeRecovery(req.recovery);
    this.record(user, 'recovery_code_rotated');
    this.save(db);
  }

  async deleteAccount(req: DeleteAccountRequest): Promise<void> {
    await tick();
    const { db, user } = this.current();
    if (!(await checkVerifier(user.verifier, req.authHash))) throw new ApiError('invalid_credentials');
    delete db[key(user.email)];
    this.save(db);
    this.session = null;
  }

  async getItems(): Promise<VaultItemDto[]> {
    await tick();
    return structuredClone(this.current().user.items);
  }

  async createItem(req: CreateItemRequest): Promise<VaultItemDto> {
    await tick();
    const { db, user } = this.current();
    if (user.items.some((i) => i.id === req.id)) throw new ApiError('conflict');
    const now = new Date().toISOString();
    const item: VaultItemDto = { id: req.id, revision: 1, data: req.data, createdAt: now, updatedAt: now };
    user.items.push(item);
    this.record(user, 'item_created', req.id);
    this.save(db);
    return structuredClone(item);
  }

  async updateItem(id: string, req: UpdateItemRequest): Promise<VaultItemDto> {
    await tick();
    const { db, user } = this.current();
    const item = user.items.find((i) => i.id === id);
    if (!item) throw new ApiError('not_found');
    if (item.revision !== req.revision) throw new ApiError('conflict');
    item.data = req.data;
    item.revision += 1;
    item.updatedAt = new Date().toISOString();
    this.record(user, 'item_updated', id);
    this.save(db);
    return structuredClone(item);
  }

  async deleteItem(id: string): Promise<void> {
    await tick();
    const { db, user } = this.current();
    const before = user.items.length;
    user.items = user.items.filter((i) => i.id !== id);
    if (user.items.length === before) throw new ApiError('not_found');
    this.record(user, 'item_deleted', id);
    this.save(db);
  }

  async getActivity(): Promise<ActivityDto[]> {
    await tick();
    return structuredClone(this.current().user.activity);
  }

  async logEvent(req: LogEventRequest): Promise<void> {
    const { db, user } = this.current();
    this.record(user, req.type, req.itemId);
    this.save(db);
  }

  async getSettings(): Promise<Settings> {
    return { ...this.current().user.settings };
  }

  async updateSettings(settings: Settings): Promise<Settings> {
    await tick();
    const { db, user } = this.current();
    user.settings = { ...settings };
    this.save(db);
    return { ...user.settings };
  }

  private current(): { db: Db; user: DemoUser } {
    const db = this.db();
    const user = this.session ? db[this.session] : undefined;
    if (!user) throw new ApiError('unauthorized');
    return { db, user };
  }

  private record(user: DemoUser, type: ActivityType, itemId: string | null = null): void {
    user.activity.unshift({ id: toBase64(randomBytes(9)), type, itemId, at: new Date().toISOString(), device: deviceName() });
    user.activity.length = Math.min(user.activity.length, MAX_ACTIVITY);
  }

  private db(): Db {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Db;
    } catch {
      return {};
    }
  }

  private save(db: Db): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      throw new ApiError('unknown', 'No se pudo guardar en este navegador.');
    }
  }
}

function key(email: string): string {
  return email.trim().toLowerCase();
}

function tick(ms = 140): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

/** Server-side hashing of the client's auth hash, as the real backend must do. */
async function makeVerifier(authHash: string, salt = toBase64(randomBytes(16))): Promise<Verifier> {
  const base = await crypto.subtle.importKey('raw', fromBase64(authHash), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: fromBase64(salt), iterations: 100_000 }, base, 256);
  return { salt, hash: toBase64(new Uint8Array(bits)) };
}

async function checkVerifier(stored: Verifier, authHash: string): Promise<boolean> {
  const probe = await makeVerifier(authHash, stored.salt);
  return sameSecret(probe.hash, stored.hash);
}

async function storeRecovery(r: RecoveryKeys): Promise<StoredRecovery> {
  return { kdf: r.kdf, verifier: await makeVerifier(r.authHash), protectedVaultKey: r.protectedVaultKey };
}

async function fakeKdf(seed: string): Promise<KdfParams> {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', utf8(`gestorclaves-demo:${key(seed)}`)));
  return { ...DEFAULT_KDF, salt: toBase64(digest.slice(0, 16)) };
}

function deviceName(): string {
  const ua = navigator.userAgent;
  const browser = /Edg\//.test(ua) ? 'Edge' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Navegador';
  const os = /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Windows/.test(ua) ? 'Windows' : /Mac OS/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'otro sistema';
  return `${browser} en ${os}`;
}
