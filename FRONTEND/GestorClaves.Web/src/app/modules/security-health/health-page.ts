import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CredentialView, Issue, Tone } from '../../core/vault/vault.models';
import { VaultStore } from '../../core/vault/vault.store';
import { Icon } from '../../shared/icon/icon';
import { Rosette } from '../../shared/rosette/rosette';
import { HealthFix } from './health-fix/health-fix';

interface FixGroup {
  issue: Issue;
  title: string;
  short: string;
  why: string;
  items: { item: CredentialView; sharedWith: string[] }[];
}

const GROUPS: Omit<FixGroup, 'items'>[] = [
  { issue: 'reutilizada', title: 'Contraseñas reutilizadas', short: 'reutilizadas', why: 'Son las más urgentes: una filtración en un sitio abre todos los demás.' },
  { issue: 'debil', title: 'Contraseñas débiles', short: 'débiles', why: 'Son cortas o predecibles. Una generada de 20 caracteres resuelve el problema.' },
  { issue: 'antigua', title: 'Más de un año sin cambiar', short: 'con más de un año', why: 'Son fuertes, pero llevan tiempo expuestas a posibles filtraciones.' },
];

@Component({
  selector: 'app-health-page',
  imports: [RouterLink, Icon, Rosette, HealthFix],
  templateUrl: './health-page.html',
  styleUrl: './health-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HealthPage {
  protected readonly vault = inject(VaultStore);

  protected readonly lobes = computed(() => 4 + Math.round(this.vault.score() / 14));
  protected readonly strands = computed<Tone[]>(() => (this.vault.strands().length ? this.vault.strands() : ['ok']));

  /** Each credential appears once, under its most serious problem. */
  protected readonly groups = computed<FixGroup[]>(() => {
    const shared = new Map<string, string[]>();
    for (const group of this.vault.reusedGroups()) {
      for (const c of group) shared.set(c.id, group.filter((o) => o.id !== c.id).map((o) => o.service));
    }
    const placed = new Set<string>();
    return GROUPS.map((g) => {
      const items = this.vault
        .credentials()
        .filter((c) => c.issues.includes(g.issue) && !placed.has(c.id))
        .map((item) => {
          placed.add(item.id);
          return { item, sharedWith: shared.get(item.id) ?? [] };
        });
      return { ...g, items };
    }).filter((g) => g.items.length);
  });

  protected readonly verdict = computed(() => {
    const n = this.vault.needsAttention();
    if (!this.vault.credentials().length) return 'Agrega credenciales a tu bóveda y aquí verás cómo están.';
    if (!n) return 'Todas tus contraseñas son únicas, fuertes y recientes. La roseta está cerrada.';
    return `${n === 1 ? 'Falta 1 arreglo' : `Faltan ${n} arreglos`} para cerrar la roseta. Empieza por las reutilizadas.`;
  });
}
