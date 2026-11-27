import { ChangeDetectionStrategy, Component, computed, inject, input, model, signal } from '@angular/core';
import { ClipboardService } from '../../core/clipboard/clipboard.service';
import { Icon } from '../icon/icon';

/** Shows a freshly issued recovery code and asks the user to confirm they saved it. */
@Component({
  selector: 'app-recovery-code',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="code-plate">
      <p class="code data" [attr.aria-label]="'Código de recuperación: ' + spoken()">
        @for (group of groups(); track $index) {
          <span>{{ group }}</span>
        }
      </p>
    </div>
    <div class="actions">
      <button type="button" class="btn btn-ghost" (click)="copy()">
        <app-icon [name]="copied() ? 'check' : 'copy'" [size]="18" /> {{ copied() ? 'Copiado' : 'Copiar código' }}
      </button>
      <button type="button" class="btn btn-ghost" (click)="download()">
        <app-icon name="download" [size]="18" /> Descargar .txt
      </button>
    </div>
    <p class="hint">
      Guárdalo fuera de este dispositivo: impreso, o en otro gestor. Es la única forma de entrar si olvidas tu
      contraseña maestra, y no se puede volver a mostrar.
    </p>
    <label class="confirm">
      <input type="checkbox" [checked]="saved()" (change)="saved.set($any($event.target).checked)" />
      Guardé mi código de recuperación en un lugar seguro.
    </label>
  `,
  styles: `
    :host { display: grid; gap: 14px; }
    .code-plate {
      border: 1px solid var(--gold); border-radius: var(--radius);
      background: var(--gold-tint); padding: 18px 16px;
      box-shadow: inset 0 0 0 4px var(--surface), inset 0 0 0 5px #e2cf8a;
    }
    .code { margin: 0; display: grid; grid-template-columns: repeat(4, auto); justify-content: center; gap: 8px 16px; font-size: 1.3125rem; font-weight: 600; letter-spacing: 0.08em; color: var(--ink); }
    .actions { display: flex; flex-wrap: wrap; gap: 10px; }
    .confirm { display: flex; gap: 10px; align-items: flex-start; font-weight: 600; cursor: pointer; }
    .confirm input { width: 20px; height: 20px; margin: 2px 0 0; accent-color: var(--intaglio); flex: none; }
    @media (max-width: 420px) { .code { grid-template-columns: repeat(2, auto); font-size: 1.1875rem; } }
  `,
})
export class RecoveryCode {
  private readonly clipboard = inject(ClipboardService);

  readonly code = input.required<string>();
  readonly email = input('');
  readonly saved = model(false);

  protected readonly copied = signal(false);
  protected readonly groups = computed(() => this.code().split('-'));
  protected readonly spoken = computed(() => this.code().split('').join(' '));

  protected async copy(): Promise<void> {
    if (await this.clipboard.copy(this.code(), 'código de recuperación')) {
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 1800);
    }
  }

  protected download(): void {
    const text = [
      'GestorClaves · Código de recuperación',
      '',
      this.email() ? `Cuenta: ${this.email()}` : '',
      `Código: ${this.code()}`,
      '',
      'Úsalo en «¿Olvidaste tu contraseña maestra?» para crear una nueva.',
      'Después de usarlo recibirás un código nuevo; este dejará de funcionar.',
    ]
      .filter((l, i) => l || i !== 2)
      .join('\r\n');
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'gestorclaves-codigo-recuperacion.txt';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}
