import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Tone } from '../../vault/vault.models';
import { Rosette } from '../../../shared/rosette/rosette';

/** The intaglio plate with its rosette beside a paper panel, shared by every auth screen. */
@Component({
  selector: 'app-auth-layout',
  imports: [Rosette],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './auth-layout.html',
  styleUrl: './auth-layout.css',
})
export class AuthLayout {
  /** Draws the seal stroke by stroke (on a successful unlock). */
  readonly drawing = input(false);
  readonly caption = input('Cada línea de esta roseta será una de tus contraseñas.');
  protected readonly strands: Tone[] = Array.from({ length: 12 }, () => 'ok');
  /** Fewer strands for the phone band, so the seal stays line-drawn at 56px. */
  protected readonly markStrands: Tone[] = ['ok', 'ok', 'ok'];
  protected readonly micro = 'GESTORCLAVES · BÓVEDA PERSONAL · '.repeat(12);
  protected readonly microAlt = 'BÓVEDA PERSONAL · GESTORCLAVES · '.repeat(12);
}
