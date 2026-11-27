import { StrengthResult } from '../crypto/strength';

/** What gets encrypted for each item. The server never sees any of it. */
export interface CredentialSecret {
  service: string;
  username: string;
  password: string;
  url: string;
  notes: string;
  /** Epoch ms of the last password change (editing other fields does not reset it). */
  passwordChangedAt: number;
}

export interface Credential extends CredentialSecret {
  id: string;
  revision: number;
  updatedAt: string;
}

export type CredentialInput = Omit<CredentialSecret, 'passwordChangedAt'>;

export type Issue = 'reutilizada' | 'debil' | 'antigua';

export interface CredentialView extends Credential {
  strength: StrengthResult;
  issues: Issue[];
  /** Days since the last password change. */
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

export function toneOf(issues: Issue[]): Tone {
  if (issues.includes('reutilizada') || issues.includes('debil')) return 'critico';
  if (issues.includes('antigua')) return 'antiguo';
  return 'ok';
}
