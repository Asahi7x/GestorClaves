import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Tone } from '../../core/vault/vault.models';

interface Band {
  r: number;
  a: number;
}

/** Fixed geometry: every rosette in the app shares this scale. */
const BANDS: Band[] = [
  { r: 72, a: 17 },
  { r: 45, a: 10 },
  { r: 24, a: 5 },
];

const TONE_STROKE: Record<Tone, string> = {
  ok: 'var(--rosette-ok, var(--intaglio))',
  critico: 'var(--burgundy)',
  antiguo: 'var(--gold)',
};

interface StrandPath {
  d: string;
  stroke: string;
  delay: string;
}

/** Angle (radians) at the top of the rosette where an open seal breaks. */
const GAP_CENTER = -Math.PI / 2;

function wavePath(band: Band, lobes: number, phase: number, gap = 0): string {
  const steps = Math.min(360, Math.max(96, lobes * 28));
  const span = Math.PI * 2 - gap;
  const start = GAP_CENTER + gap / 2;
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const t = start + (i / steps) * span;
    const rr = band.r + band.a * Math.sin(lobes * t + phase);
    const x = (rr * Math.cos(t)).toFixed(2);
    const y = (rr * Math.sin(t)).toFixed(2);
    d += i === 0 ? `M${x} ${y}` : `L${x} ${y}`;
  }
  return gap > 0 ? d : d + 'Z';
}

/**
 * Guilloché rosette. Each strand is one woven line; the number of lobes,
 * strands and bands encodes strength. Decorative unless `label` is set.
 * With `broken`, the seal opens at the top: the open sector grows with the
 * share of problem strands, and it only closes when every credential is healthy.
 */
@Component({
  selector: 'app-rosette',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      viewBox="-100 -100 200 200"
      [attr.width]="size()"
      [attr.height]="size()"
      [attr.role]="label() ? 'img' : null"
      [attr.aria-label]="label() || null"
      [attr.aria-hidden]="label() ? null : 'true'"
      [class.drawing]="draw()"
      focusable="false"
    >
      <circle r="97" fill="none" stroke="var(--gold)" [attr.stroke-width]="ring()" vector-effect="non-scaling-stroke" />
      @for (p of paths(); track $index) {
        <path
          [attr.d]="p.d"
          fill="none"
          [attr.stroke]="p.stroke"
          [attr.stroke-width]="weight()"
          vector-effect="non-scaling-stroke"
          pathLength="1"
          [style.animation-delay]="p.delay"
        />
      }
      <circle r="13" fill="none" stroke="var(--steel)" [attr.stroke-width]="ring()" vector-effect="non-scaling-stroke" />
      <circle r="9" fill="none" stroke="var(--steel)" [attr.stroke-width]="ring()" vector-effect="non-scaling-stroke" />
    </svg>
  `,
  styles: `
    :host { display: inline-block; line-height: 0; }
    svg { overflow: visible; }
    path { stroke-linejoin: round; }
    .drawing path {
      stroke-dasharray: 1;
      stroke-dashoffset: 1;
      animation: rosette-draw 1100ms var(--ease-out) forwards;
    }
    @keyframes rosette-draw { to { stroke-dashoffset: 0; } }
    @media (prefers-reduced-motion: reduce) {
      .drawing path { stroke-dasharray: none; stroke-dashoffset: 0; animation: none; }
    }
  `,
})
export class Rosette {
  /** One entry per strand; its tone colours that strand. */
  readonly strands = input.required<Tone[]>();
  readonly lobes = input(6);
  readonly bands = input(2);
  readonly size = input(40);
  readonly weight = input(1);
  readonly draw = input(false);
  readonly label = input('');
  /** Opens the seal in proportion to problem strands, so an unhealthy vault reads as unfinished. */
  readonly broken = input(false);

  protected readonly ring = computed(() => Math.max(0.75, this.weight() * 0.9));

  protected readonly paths = computed<StrandPath[]>(() => {
    const strands = this.strands();
    const n = Math.max(1, strands.length);
    const lobes = Math.max(2, Math.round(this.lobes()));
    const problems = strands.filter((t) => t !== 'ok').length;
    const gap = this.broken() && problems ? Math.max(0.5, (problems / n) * Math.PI * 1.1) : 0;
    const bands = BANDS.slice(0, Math.min(3, Math.max(1, this.bands())));
    const out: StrandPath[] = [];
    bands.forEach((band, b) => {
      strands.forEach((tone, j) => {
        const phase = (Math.PI * 2 * j) / n / (b % 2 === 0 ? 1 : 2);
        out.push({
          d: wavePath(band, lobes + b, phase, gap),
          stroke: TONE_STROKE[tone],
          delay: `${b * 140 + j * (420 / n)}ms`,
        });
      });
    });
    return out;
  });
}

/**
 * Maps a 0–100 strength score onto the shared rosette scale, sized for
 * small marks: few strands on the outer band so each line stays legible.
 */
export function rosetteFor(score: number): { count: number; lobes: number; bands: number } {
  return {
    count: 1 + Math.round(score / 25),
    lobes: 3 + Math.round(score / 20),
    bands: 1,
  };
}
