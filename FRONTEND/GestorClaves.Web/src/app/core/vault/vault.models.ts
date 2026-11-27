import { StrengthResult } from '../crypto/strength';

export type Category = 'finanzas' | 'correo' | 'trabajo' | 'ocio' | 'gobierno' | 'compras';

export interface Credential {
  id: string;
  service: string;
  username: string;
  password: string;
  url: string;
  category: Category;
  /** Epoch milliseconds of the last password change. */
  changedAt: number;
}

export type Issue = 'reutilizada' | 'debil' | 'antigua';

export interface CredentialView extends Credential {
  strength: StrengthResult;
  issues: Issue[];
  /** Days since the last change. */
  ageDays: number;
  /** 0–1: how healthy this single credential is. */
  health: number;
}

export type Tone = 'ok' | 'critico' | 'antiguo';

export const ISSUE_LABEL: Record<Issue, string> = {
  reutilizada: 'Reutilizada',
  debil: 'Débil',
  antigua: 'Más de un año sin cambiar',
};

export const CATEGORY_LABEL: Record<Category, string> = {
  finanzas: 'Finanzas',
  correo: 'Correo',
  trabajo: 'Trabajo',
  ocio: 'Ocio',
  gobierno: 'Gobierno',
  compras: 'Compras',
};

export function toneOf(issues: Issue[]): Tone {
  if (issues.includes('reutilizada') || issues.includes('debil')) return 'critico';
  if (issues.includes('antigua')) return 'antiguo';
  return 'ok';
}
