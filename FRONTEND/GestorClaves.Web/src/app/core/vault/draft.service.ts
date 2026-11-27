import { Injectable, signal } from '@angular/core';

/** Hands a generated password to the vault's "new credential" form. Memory only. */
@Injectable({ providedIn: 'root' })
export class DraftService {
  private readonly pending = signal<string | null>(null);

  offer(password: string): void {
    this.pending.set(password);
  }

  take(): string | null {
    const value = this.pending();
    this.pending.set(null);
    return value;
  }
}
