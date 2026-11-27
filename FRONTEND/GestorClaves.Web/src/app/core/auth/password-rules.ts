import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { estimateStrength } from '../crypto/strength';

/** Minimum estimated entropy for a master password. */
export const MIN_MASTER_BITS = 60;

export const strongEnough: ValidatorFn = (c: AbstractControl): ValidationErrors | null =>
  c.value && estimateStrength(c.value as string).bits < MIN_MASTER_BITS ? { weak: true } : null;

export function matches(other: () => string): ValidatorFn {
  return (c: AbstractControl): ValidationErrors | null => (c.value && c.value !== other() ? { mismatch: true } : null);
}
