import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ActivityStore } from '../../core/activity/activity.store';
import { ActivityDto, ActivityType } from '../../core/api/api.models';
import { VaultStore } from '../../core/vault/vault.store';
import { Icon, IconName } from '../../shared/icon/icon';

type Kind = 'todo' | 'accesos' | 'cambios' | 'usos';

const KIND_OF: Record<ActivityType, Exclude<Kind, 'todo'>> = {
  login: 'accesos',
  login_failed: 'accesos',
  account_recovered: 'accesos',
  master_password_changed: 'cambios',
  recovery_code_rotated: 'cambios',
  item_created: 'cambios',
  item_updated: 'cambios',
  item_deleted: 'cambios',
  password_copied: 'usos',
  password_revealed: 'usos',
};

const ICON_OF: Record<ActivityType, IconName> = {
  login: 'lock',
  login_failed: 'alert',
  account_recovered: 'key',
  master_password_changed: 'key',
  recovery_code_rotated: 'refresh',
  item_created: 'plus',
  item_updated: 'edit',
  item_deleted: 'trash',
  password_copied: 'copy',
  password_revealed: 'eye',
};

interface Row {
  id: string;
  icon: IconName;
  text: string;
  itemId: string | null;
  linkable: boolean;
  time: string;
  device: string;
  alert: boolean;
}

interface Day {
  label: string;
  rows: Row[];
}

const TIME = new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit' });
const DATE = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long' });

@Component({
  selector: 'app-activity-page',
  imports: [RouterLink, Icon],
  templateUrl: './activity-page.html',
  styleUrl: './activity-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActivityPage {
  protected readonly activity = inject(ActivityStore);
  private readonly vault = inject(VaultStore);

  protected readonly kind = signal<Kind>('todo');
  protected readonly kinds: { id: Kind; label: string }[] = [
    { id: 'todo', label: 'Todo' },
    { id: 'accesos', label: 'Accesos' },
    { id: 'cambios', label: 'Cambios' },
    { id: 'usos', label: 'Copias y vistas' },
  ];

  protected readonly failedRecently = computed(() => {
    const dayAgo = Date.now() - 86_400_000;
    return this.activity.events().filter((e) => e.type === 'login_failed' && Date.parse(e.at) > dayAgo).length;
  });

  protected readonly days = computed<Day[]>(() => {
    const k = this.kind();
    const byDay = new Map<string, Row[]>();
    for (const e of this.activity.events()) {
      if (k !== 'todo' && KIND_OF[e.type] !== k) continue;
      const label = this.dayLabel(new Date(e.at));
      byDay.set(label, [...(byDay.get(label) ?? []), this.toRow(e)]);
    }
    return [...byDay.entries()].map(([label, rows]) => ({ label, rows }));
  });

  constructor() {
    this.refresh();
  }

  protected refresh(): void {
    this.activity.load().catch(() => undefined);
  }

  private toRow(e: ActivityDto): Row {
    const item = e.itemId ? this.vault.byId(e.itemId) : undefined;
    const name = item ? item.service : 'una credencial eliminada';
    const text: Record<ActivityType, string> = {
      login: 'Desbloqueaste la bóveda',
      login_failed: 'Intento fallido de desbloqueo',
      account_recovered: 'Recuperaste el acceso con tu código',
      master_password_changed: 'Cambiaste tu contraseña maestra',
      recovery_code_rotated: 'Generaste un código de recuperación nuevo',
      item_created: `Agregaste ${name}`,
      item_updated: `Editaste ${name}`,
      item_deleted: 'Eliminaste una credencial',
      password_copied: `Copiaste la contraseña de ${name}`,
      password_revealed: `Mostraste la contraseña de ${name}`,
    };
    return {
      id: e.id,
      icon: ICON_OF[e.type],
      text: text[e.type],
      itemId: e.itemId,
      linkable: !!item,
      time: TIME.format(new Date(e.at)),
      device: e.device,
      alert: e.type === 'login_failed',
    };
  }

  private dayLabel(d: Date): string {
    const today = new Date();
    const yesterday = new Date(today.getTime() - 86_400_000);
    if (d.toDateString() === today.toDateString()) return 'Hoy';
    if (d.toDateString() === yesterday.toDateString()) return 'Ayer';
    const text = DATE.format(d);
    return text.charAt(0).toUpperCase() + text.slice(1);
  }
}
