export type StrengthLevel = 'debil' | 'aceptable' | 'fuerte' | 'muy-fuerte';

export interface StrengthResult {
  /** Estimated entropy in bits, after penalties. */
  bits: number;
  /** 0–100 on the fixed scale every rosette shares. */
  score: number;
  level: StrengthLevel;
}

const COMMON = ['password', 'contraseña', 'qwerty', '123456', 'admin', 'letmein', 'welcome', 'iloveyou', 'ecuador', 'futbol'];

function poolSize(pw: string): number {
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[0-9]/.test(pw)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(pw)) pool += 33;
  return pool;
}

/**
 * Rough, honest estimate: character-pool entropy with penalties for
 * repeats, sequences and common words. Not a substitute for zxcvbn.
 */
export function estimateStrength(pw: string): StrengthResult {
  if (!pw) return { bits: 0, score: 0, level: 'debil' };
  let bits = pw.length * Math.log2(Math.max(poolSize(pw), 1));

  if (/(.)\1{2,}/.test(pw)) bits *= 0.75;
  if (/(?:0123|1234|2345|3456|4567|5678|6789|abcd|bcde|cdef)/i.test(pw)) bits *= 0.7;
  const lower = pw.toLowerCase();
  if (COMMON.some((w) => lower.includes(w))) bits *= 0.45;
  if (/(19|20)\d{2}$/.test(pw)) bits *= 0.85;

  bits = Math.round(bits);
  const score = Math.min(100, Math.round((bits / 110) * 100));
  const level: StrengthLevel = bits < 45 ? 'debil' : bits < 65 ? 'aceptable' : bits < 90 ? 'fuerte' : 'muy-fuerte';
  return { bits, score, level };
}

export const LEVEL_LABEL: Record<StrengthLevel, string> = {
  debil: 'Débil',
  aceptable: 'Aceptable',
  fuerte: 'Fuerte',
  'muy-fuerte': 'Muy fuerte',
};

const ALPHABET = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!#$%&*+-=?@_';

/** Generates a random password with the Web Crypto API. */
export function generatePassword(length = 20): string {
  // Rejection sampling avoids modulo bias.
  const n = ALPHABET.length;
  const limit = Math.floor(0x1_0000_0000 / n) * n;
  const out: string[] = [];
  const buf = new Uint32Array(1);
  while (out.length < length) {
    crypto.getRandomValues(buf);
    if (buf[0] < limit) out.push(ALPHABET[buf[0] % n]);
  }
  return out.join('');
}
