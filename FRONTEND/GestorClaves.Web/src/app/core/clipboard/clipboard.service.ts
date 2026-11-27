import { Injectable, inject, signal } from '@angular/core';
import { SessionService } from '../auth/session.service';

/** Copies secrets and clears the clipboard after the configured delay. */
@Injectable({ providedIn: 'root' })
export class ClipboardService {
  private readonly session = inject(SessionService);
  private clearTimer: ReturnType<typeof setTimeout> | null = null;

  /** Text for the polite live region. */
  readonly announcement = signal('');

  async copy(value: string, what: string, sensitive = true): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      this.announcement.set(`No se pudo copiar ${what}. Revisa los permisos del navegador.`);
      return false;
    }
    if (!sensitive) {
      this.announcement.set(`Copiado: ${what}.`);
      return true;
    }
    const seconds = this.session.settings().clipboardClearSeconds;
    this.announcement.set(`Copiado: ${what}. Se borrará del portapapeles en ${seconds} segundos.`);
    if (this.clearTimer) clearTimeout(this.clearTimer);
    this.clearTimer = setTimeout(() => {
      navigator.clipboard.writeText('').catch(() => undefined);
    }, seconds * 1000);
    return true;
  }

  announce(message: string): void {
    this.announcement.set(message);
  }
}
