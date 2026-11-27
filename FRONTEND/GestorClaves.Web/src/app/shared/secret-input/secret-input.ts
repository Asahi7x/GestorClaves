import { ChangeDetectionStrategy, Component, ElementRef, forwardRef, input, signal, viewChild } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Icon } from '../icon/icon';

/** Password field with a show/hide toggle; works with reactive forms. */
@Component({
  selector: 'app-secret-input',
  imports: [Icon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => SecretInput), multi: true }],
  template: `
    <div class="secret-field">
      <input
        #field
        class="field"
        [id]="inputId()"
        [type]="shown() ? 'text' : 'password'"
        [attr.autocomplete]="autocomplete()"
        [attr.aria-invalid]="invalid()"
        [attr.aria-describedby]="describedBy() || null"
        [disabled]="disabled()"
        [value]="value()"
        spellcheck="false"
        autocapitalize="off"
        (input)="onInput($event)"
        (blur)="onTouched()"
      />
      <button
        type="button"
        class="reveal"
        (click)="shown.set(!shown())"
        [attr.aria-pressed]="shown()"
        [attr.aria-label]="(shown() ? 'Ocultar ' : 'Mostrar ') + what()"
      >
        <app-icon [name]="shown() ? 'eye-off' : 'eye'" />
      </button>
    </div>
  `,
  styles: `:host { display: block; }`,
})
export class SecretInput implements ControlValueAccessor {
  readonly inputId = input.required<string>();
  readonly autocomplete = input('current-password');
  readonly invalid = input(false);
  readonly describedBy = input('');
  /** Names the field in the toggle's label, e.g. "contraseña maestra". */
  readonly what = input('contraseña');

  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');
  protected readonly shown = signal(false);
  protected readonly value = signal('');
  protected readonly disabled = signal(false);
  private onChange: (v: string) => void = () => undefined;
  protected onTouched: () => void = () => undefined;

  focus(): void {
    this.field().nativeElement.focus();
  }

  protected onInput(event: Event): void {
    const v = (event.target as HTMLInputElement).value;
    this.value.set(v);
    this.onChange(v);
  }

  writeValue(v: string | null): void {
    this.value.set(v ?? '');
  }

  registerOnChange(fn: (v: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }
}
