import { Injectable, signal } from '@angular/core';

export const CLEAR_AFTER_SECONDS = 30;

/** Copies secrets and clears the clipboard after a short delay. */
@Injectable({ providedIn: 'root' })
export class ClipboardService {
  private clearTimer: ReturnType<typeof setTimeout> | null = null;

  /** Text for the polite live region. */
  readonly announcement = signal('');

  async copy(value: string, what: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      this.announcement.set(`No se pudo copiar ${what}. Revisa los permisos del navegador.`);
      return false;
    }
    this.announcement.set(`Copiado: ${what}. Se borrará del portapapeles en ${CLEAR_AFTER_SECONDS} segundos.`);
    if (this.clearTimer) clearTimeout(this.clearTimer);
    this.clearTimer = setTimeout(() => {
      navigator.clipboard.writeText('').catch(() => undefined);
    }, CLEAR_AFTER_SECONDS * 1000);
    return true;
  }
}
