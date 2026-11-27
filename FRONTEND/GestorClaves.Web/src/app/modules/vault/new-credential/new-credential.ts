import { AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, computed, inject, output, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LEVEL_LABEL, estimateStrength, generatePassword } from '../../../core/crypto/strength';
import { NewCredential } from '../../../core/vault/vault.store';
import { Icon } from '../../../shared/icon/icon';
import { Rosette, rosetteFor } from '../../../shared/rosette/rosette';
import { Tone } from '../../../core/vault/vault.models';

@Component({
  selector: 'app-new-credential',
  imports: [ReactiveFormsModule, Icon, Rosette],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './new-credential.css',
  template: `
    <section class="sheet" aria-labelledby="new-title">
      <div class="sheet-head">
        <h2 id="new-title">Nueva credencial</h2>
        <button type="button" class="close" (click)="cancel.emit()" aria-label="Cerrar sin guardar">
          <app-icon name="close" />
        </button>
      </div>
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <div class="grid">
          <div class="row">
            <label for="nc-service">Servicio</label>
            <input #first id="nc-service" class="field" formControlName="service" autocomplete="off" placeholder="Ej. Banco Guayaquil"
              [attr.aria-invalid]="bad('service')" [attr.aria-describedby]="bad('service') ? 'nc-service-err' : null" />
            @if (bad('service')) { <p class="error" id="nc-service-err">Escribe el nombre del servicio.</p> }
          </div>
          <div class="row">
            <label for="nc-user">Usuario o correo</label>
            <input id="nc-user" class="field" formControlName="username" autocomplete="off"
              [attr.aria-invalid]="bad('username')" [attr.aria-describedby]="bad('username') ? 'nc-user-err' : null" />
            @if (bad('username')) { <p class="error" id="nc-user-err">Escribe el usuario con el que entras.</p> }
          </div>
          <div class="row wide">
            <label for="nc-pw">Contraseña</label>
            <div class="pw-line">
              <input id="nc-pw" class="field data" formControlName="password" autocomplete="new-password" spellcheck="false"
                [attr.aria-invalid]="bad('password')" [attr.aria-describedby]="bad('password') ? 'nc-pw-err' : 'nc-pw-meter'" />
              <button type="button" class="btn btn-ghost" (click)="generate()">
                <app-icon name="dice" [size]="18" /> Generar
              </button>
            </div>
            @if (bad('password')) {
              <p class="error" id="nc-pw-err">Escribe o genera una contraseña.</p>
            } @else {
            <p class="meter" id="nc-pw-meter" aria-live="polite">
              <app-rosette [strands]="strands()" [lobes]="shape().lobes" [bands]="shape().bands" [size]="28" />
              @if (password()) {
                <span><strong>{{ level() }}</strong> · <span class="data">{{ strength().bits }} bits</span></span>
              } @else {
                <span>Escribe una contraseña o genera una segura.</span>
              }
            </p>
            }
          </div>
          <div class="row wide">
            <label for="nc-url">Sitio web <span class="opt">(opcional)</span></label>
            <input id="nc-url" class="field" formControlName="url" inputmode="url" autocomplete="off" placeholder="ejemplo.com" />
          </div>
        </div>
        <div class="actions">
          <button type="button" class="btn btn-ghost" (click)="cancel.emit()">Cancelar</button>
          <button type="submit" class="btn btn-primary"><app-icon name="check" [size]="18" /> Guardar credencial</button>
        </div>
      </form>
    </section>
  `,
})
export class NewCredentialForm implements AfterViewInit {
  private readonly fb = inject(FormBuilder);
  private readonly first = viewChild.required<ElementRef<HTMLInputElement>>('first');

  readonly saved = output<NewCredential>();
  readonly cancel = output<void>();

  protected readonly form = this.fb.nonNullable.group({
    service: ['', Validators.required],
    username: ['', Validators.required],
    password: ['', Validators.required],
    url: [''],
  });

  private readonly submitted = signal(false);
  protected readonly password = toSignal(this.form.controls.password.valueChanges, { initialValue: '' });
  protected readonly strength = computed(() => estimateStrength(this.password()));
  protected readonly level = computed(() => LEVEL_LABEL[this.strength().level]);
  protected readonly shape = computed(() => rosetteFor(this.strength().score));
  protected readonly strands = computed<Tone[]>(() =>
    Array.from({ length: this.shape().count }, () => (this.password() && this.strength().level === 'debil' ? 'critico' : 'ok')),
  );

  ngAfterViewInit(): void {
    this.first().nativeElement.focus();
  }

  protected bad(name: 'service' | 'username' | 'password'): boolean {
    return this.submitted() && this.form.controls[name].invalid;
  }

  protected generate(): void {
    this.form.controls.password.setValue(generatePassword(20));
  }

  protected submit(): void {
    this.submitted.set(true);
    if (this.form.invalid) return;
    this.saved.emit(this.form.getRawValue());
  }
}
