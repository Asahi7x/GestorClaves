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

export interface GeneratorOptions {
  length: number;
  upper: boolean;
  lower: boolean;
  digits: boolean;
  symbols: boolean;
  /** Leaves out look-alikes: 0 O o, 1 l I, 5 S, 2 Z, 8 B. */
  avoidAmbiguous: boolean;
}

export const DEFAULT_GENERATOR: GeneratorOptions = { length: 20, upper: true, lower: true, digits: true, symbols: true, avoidAmbiguous: true };

const SETS = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  digits: '0123456789',
  symbols: '!#$%&*+-=?@_~^.,:;',
};
const AMBIGUOUS = /[0Oo1lI5S2Z8B]/g;

/** Unbiased random integer in [0, max) from the Web Crypto API (rejection sampling). */
function randomIndex(max: number): number {
  const limit = Math.floor(0x1_0000_0000 / max) * max;
  const buf = new Uint32Array(1);
  do crypto.getRandomValues(buf);
  while (buf[0] >= limit);
  return buf[0] % max;
}

/**
 * Generates a password with at least one character from every chosen set,
 * then shuffles it so the guaranteed characters do not sit at the start.
 */
export function generatePassword(lengthOrOptions: number | GeneratorOptions = DEFAULT_GENERATOR): string {
  const opts = typeof lengthOrOptions === 'number' ? { ...DEFAULT_GENERATOR, length: lengthOrOptions } : lengthOrOptions;
  const sets = (['upper', 'lower', 'digits', 'symbols'] as const)
    .filter((k) => opts[k])
    .map((k) => (opts.avoidAmbiguous ? SETS[k].replace(AMBIGUOUS, '') : SETS[k]));
  if (!sets.length) sets.push(SETS.lower);
  const all = sets.join('');
  const length = Math.max(opts.length, sets.length);
  const out = sets.map((set) => set[randomIndex(set.length)]);
  while (out.length < length) out.push(all[randomIndex(all.length)]);
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out.join('');
}
