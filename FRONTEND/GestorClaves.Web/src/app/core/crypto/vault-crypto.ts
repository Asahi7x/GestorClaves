import { argon2id } from 'hash-wasm';
import { Bytes, fromBase64, fromUtf8, normalizeBase32, randomBytes, toBase32, toBase64, utf8, wipe } from './encoding';

/**
 * Zero-knowledge key hierarchy (see PRODUCT.md, "Encryption model"):
 *
 *   master password ──Argon2id(salt)──▶ master key (32 B, never leaves the browser)
 *        master key ──HKDF "enc"──▶ wrapping key (AES-256-GCM)
 *        master key ──HKDF "auth"─▶ auth hash (sent to the server, which hashes it again)
 *   random vault key (32 B) ──wrapped by wrapping key──▶ protectedVaultKey (stored on the server)
 *   every item ──AES-256-GCM(vault key, random IV, AAD = item id)──▶ cipher string
 *
 * The recovery code follows the same path with its own salt and wraps a
 * second copy of the vault key.
 */

export interface KdfParams {
  algorithm: 'argon2id';
  /** Memory cost in KiB. */
  memoryKiB: number;
  iterations: number;
  parallelism: number;
  /** Base64, 16 random bytes per account. */
  salt: string;
}

export const DEFAULT_KDF: Omit<KdfParams, 'salt'> = {
  algorithm: 'argon2id',
  memoryKiB: 64 * 1024,
  iterations: 3,
  parallelism: 1,
};

/** Prefix that versions every cipher string, so the format can evolve. */
const CIPHER_VERSION = '1';

export interface DerivedKeys {
  wrappingKey: CryptoKey;
  /** Base64. Proves knowledge of the secret without revealing the master key. */
  authHash: string;
}

export function newKdfParams(): KdfParams {
  return { ...DEFAULT_KDF, salt: toBase64(randomBytes(16)) };
}

/** Argon2id + HKDF. The intermediate master key is wiped before returning. */
export async function deriveKeys(secret: string, kdf: KdfParams): Promise<DerivedKeys> {
  const raw = await argon2id({
    password: secret.normalize('NFKC'),
    salt: fromBase64(kdf.salt),
    iterations: kdf.iterations,
    memorySize: kdf.memoryKiB,
    parallelism: kdf.parallelism,
    hashLength: 32,
    outputType: 'binary',
  });
  const master: Bytes = new Uint8Array(raw);
  wipe(raw);
  try {
    const base = await crypto.subtle.importKey('raw', master, 'HKDF', false, ['deriveKey', 'deriveBits']);
    const hkdf = (info: string) => ({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(0), info: utf8(info) });
    const wrappingKey = await crypto.subtle.deriveKey(hkdf('gestorclaves/v1/enc'), base, { name: 'AES-GCM', length: 256 }, false, [
      'encrypt',
      'decrypt',
    ]);
    const auth = new Uint8Array(await crypto.subtle.deriveBits(hkdf('gestorclaves/v1/auth'), base, 256));
    return { wrappingKey, authHash: toBase64(auth) };
  } finally {
    wipe(master);
  }
}

async function encryptBytes(key: CryptoKey, plain: Bytes, aad?: string): Promise<string> {
  const iv = randomBytes(12);
  const params: AesGcmParams = { name: 'AES-GCM', iv, ...(aad ? { additionalData: utf8(aad) } : {}) };
  const cipher = new Uint8Array(await crypto.subtle.encrypt(params, key, plain));
  return `${CIPHER_VERSION}.${toBase64(iv)}.${toBase64(cipher)}`;
}

async function decryptBytes(key: CryptoKey, cipherString: string, aad?: string): Promise<Bytes> {
  const [version, iv, data] = cipherString.split('.');
  if (version !== CIPHER_VERSION || !iv || !data) throw new Error('Formato de cifrado no reconocido.');
  const params: AesGcmParams = { name: 'AES-GCM', iv: fromBase64(iv), ...(aad ? { additionalData: utf8(aad) } : {}) };
  return new Uint8Array(await crypto.subtle.decrypt(params, key, fromBase64(data)));
}

/** A fresh random vault key, returned raw so it can be wrapped more than once. */
export function newRawVaultKey(): Bytes {
  return randomBytes(32);
}

export function wrapVaultKey(rawVaultKey: Bytes, wrappingKey: CryptoKey): Promise<string> {
  return encryptBytes(wrappingKey, rawVaultKey, 'vault-key');
}

/** Unwraps into a non-extractable AES key: it can encrypt items but can never be read back. */
export async function unwrapVaultKey(protectedVaultKey: string, wrappingKey: CryptoKey): Promise<CryptoKey> {
  const raw = await decryptBytes(wrappingKey, protectedVaultKey, 'vault-key');
  try {
    return await importVaultKey(raw);
  } finally {
    wipe(raw);
  }
}

/** Unwraps to raw bytes; only for re-wrapping (password change, new recovery code). Wipe after use. */
export function unwrapRawVaultKey(protectedVaultKey: string, wrappingKey: CryptoKey): Promise<Bytes> {
  return decryptBytes(wrappingKey, protectedVaultKey, 'vault-key');
}

export function importVaultKey(raw: Bytes): Promise<CryptoKey> {
  return crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
}

/** Encrypts a JSON value, bound to its item id so ciphertexts cannot be swapped between items. */
export function encryptJson(value: unknown, vaultKey: CryptoKey, itemId: string): Promise<string> {
  return encryptBytes(vaultKey, utf8(JSON.stringify(value)), itemId);
}

export async function decryptJson<T>(cipherString: string, vaultKey: CryptoKey, itemId: string): Promise<T> {
  return JSON.parse(fromUtf8(await decryptBytes(vaultKey, cipherString, itemId))) as T;
}

/** 160 random bits as 32 Crockford base32 characters in groups of four. */
export function newRecoveryCode(): string {
  return (toBase32(randomBytes(20)).match(/.{1,4}/g) ?? []).join('-');
}

export function normalizeRecoveryCode(code: string): string {
  return normalizeBase32(code);
}

/** Constant-shape comparison for two base64 strings. */
export function sameSecret(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
