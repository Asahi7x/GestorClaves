import { Injectable, effect, inject, signal } from '@angular/core';
import { ActivityDto, LogEventRequest } from '../api/api.models';
import { VaultApi } from '../api/vault-api';
import { SessionService } from '../auth/session.service';

/** Account activity as the server records it (metadata only, never names or secrets). */
@Injectable({ providedIn: 'root' })
export class ActivityStore {
  private readonly api = inject(VaultApi);
  private readonly session = inject(SessionService);

  readonly events = signal<ActivityDto[]>([]);
  readonly state = signal<'idle' | 'loading' | 'ready' | 'error'>('idle');

  constructor() {
    effect(() => {
      if (!this.session.unlocked()) {
        this.events.set([]);
        this.state.set('idle');
      }
    });
  }

  async load(): Promise<void> {
    this.state.set('loading');
    try {
      this.events.set(await this.api.getActivity());
      this.state.set('ready');
    } catch (err) {
      this.state.set('error');
      throw err;
    }
  }

  /** Fire-and-forget: a failed log never blocks copying or revealing. */
  log(req: LogEventRequest): void {
    this.api.logEvent(req).catch(() => undefined);
  }
}
