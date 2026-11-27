import { normalizeBase32, toBase32 } from './encoding';
import { estimateStrength, generatePassword } from './strength';
import {
  KdfParams,
  decryptJson,
  deriveKeys,
  encryptJson,
  newKdfParams,
  newRawVaultKey,
  newRecoveryCode,
  normalizeRecoveryCode,
  unwrapRawVaultKey,
  unwrapVaultKey,
  wrapVaultKey,
} from './vault-crypto';

/** Cheap parameters so the suite stays fast; production uses DEFAULT_KDF. */
function testKdf(): KdfParams {
  return { ...newKdfParams(), memoryKiB: 1024, iterations: 1 };
}

describe('vault-crypto', () => {
  it('derives the same auth hash for the same password and salt, and a different one otherwise', async () => {
    const kdf = testKdf();
    const a = await deriveKeys('correct horse', kdf);
    const b = await deriveKeys('correct horse', kdf);
    const c = await deriveKeys('correct horsf', kdf);
    const d = await deriveKeys('correct horse', testKdf());
    expect(a.authHash).toBe(b.authHash);
    expect(a.authHash).not.toBe(c.authHash);
    expect(a.authHash).not.toBe(d.authHash);
  });

  it('wraps and unwraps the vault key, and rejects the wrong password', async () => {
    const kdf = testKdf();
    const right = await deriveKeys('maestra-1', kdf);
    const wrong = await deriveKeys('maestra-2', kdf);
    const raw = newRawVaultKey();
    const wrapped = await wrapVaultKey(raw, right.wrappingKey);

    expect(await unwrapRawVaultKey(wrapped, right.wrappingKey)).toEqual(raw);
    await expect(unwrapVaultKey(wrapped, wrong.wrappingKey)).rejects.toBeTruthy();
  });

  it('never repeats ciphertext for the same plaintext', async () => {
    const keys = await deriveKeys('x', testKdf());
    const raw = newRawVaultKey();
    expect(await wrapVaultKey(raw, keys.wrappingKey)).not.toBe(await wrapVaultKey(raw, keys.wrappingKey));
  });

  it('round-trips an item and binds it to its id', async () => {
    const keys = await deriveKeys('x', testKdf());
    const vaultKey = await unwrapVaultKey(await wrapVaultKey(newRawVaultKey(), keys.wrappingKey), keys.wrappingKey);
    const item = { service: 'Gmail', password: 'ñandú-🔑-123' };
    const cipher = await encryptJson(item, vaultKey, 'item-1');

    expect(cipher.startsWith('1.')).toBe(true);
    expect(cipher).not.toContain('Gmail');
    expect(await decryptJson(cipher, vaultKey, 'item-1')).toEqual(item);
    await expect(decryptJson(cipher, vaultKey, 'item-2')).rejects.toBeTruthy();
  });

  it('formats recovery codes as 8 groups of 4 and normalizes what people type', () => {
    const code = newRecoveryCode();
    expect(code).toMatch(/^([0-9A-HJKMNP-TV-Z]{4}-){7}[0-9A-HJKMNP-TV-Z]{4}$/);
    expect(normalizeRecoveryCode(code.toLowerCase().replace(/-/g, ' '))).toBe(code.replace(/-/g, ''));
    expect(normalizeBase32('o0-il')).toBe('0011');
  });

  it('encodes base32 like the reference', () => {
    expect(toBase32(new Uint8Array([0xff, 0x00]))).toBe('ZW00');
  });
});

describe('strength', () => {
  it('scores common and short passwords as weak', () => {
    expect(estimateStrength('Ecuador2023').level).toBe('debil');
    expect(estimateStrength('password123').level).toBe('debil');
  });

  it('scores generated passwords as very strong', () => {
    const pw = generatePassword(20);
    expect(pw).toHaveLength(20);
    expect(estimateStrength(pw).level).toBe('muy-fuerte');
  });
});
