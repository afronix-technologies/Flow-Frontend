import { ChangeDetectionStrategy, Component, inject, signal, computed } from '@angular/core';
import { RouterModule } from '@angular/router';

import { NotificationService } from '@core/services/notification.service';
import { AppNotification, NotificationCategory } from '@core/models/notification.models';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiIcon } from '@shared/ui/ui-icon/ui-icon';

type FilterTab = 'all' | NotificationCategory;

interface TabDef {
  id: FilterTab;
  label: string;
  icon: string;
}

const TABS: TabDef[] = [
  { id: 'all', label: 'All', icon: 'pi-inbox' },
  { id: 'billing', label: 'Billing', icon: 'pi-credit-card' },
  { id: 'security', label: 'Security', icon: 'pi-shield' },
  { id: 'project', label: 'Projects', icon: 'pi-briefcase' },
  { id: 'team', label: 'Team', icon: 'pi-users' },
  { id: 'workspace', label: 'Workspace', icon: 'pi-th-large' },
  { id: 'system', label: 'System', icon: 'pi-info-circle' },
];

@Component({
  selector: 'app-announcements-page',
  standalone: true,
  imports: [RouterModule, PageHeader, UiButton, UiIcon],
  templateUrl: './announcements-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AnnouncementsPage {
  private readonly service = inject(NotificationService);

  readonly tabs = TABS;
  activeTab = signal<FilterTab>('all');

  private readonly filtered = computed(() => {
    const tab = this.activeTab();
    const list = this.service.all();
    return tab === 'all' ? list : list.filter(n => n.category === tab);
  });

  readonly unread = computed(() => this.service.unreadCount());

  readonly tabUnread = computed(() => {
    const counts: Partial<Record<FilterTab, number>> = {};
    for (const n of this.service.all()) {
      if (!n.read) {
        counts['all'] = (counts['all'] ?? 0) + 1;
        counts[n.category] = (counts[n.category] ?? 0) + 1;
      }
    }
    return counts;
  });

  // Group visible notifications by date bucket
  readonly groups = computed(() => {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterdayStart = new Date(todayStart.getTime() - 86_400_000);
    const weekStart = new Date(todayStart.getTime() - 6 * 86_400_000);

    const buckets: Record<string, AppNotification[]> = {
      Today: [], Yesterday: [], 'This week': [], Earlier: [],
    };

    for (const n of this.filtered()) {
      const d = new Date(n.timestamp);
      if (d >= todayStart) buckets['Today'].push(n);
      else if (d >= yesterdayStart) buckets['Yesterday'].push(n);
      else if (d >= weekStart) buckets['This week'].push(n);
      else buckets['Earlier'].push(n);
    }

    return Object.entries(buckets)
      .filter(([, items]) => items.length > 0)
      .map(([label, items]) => ({ label, items }));
  });

  readonly hasAny = computed(() => this.filtered().length > 0);

  markRead(n: AppNotification): void {
    if (!n.read) this.service.markRead(n.id);
  }

  markAllRead(): void {
    this.service.markAllRead();
  }

  relativeTime(iso: string): string {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60_000);
    const hours = Math.floor(diff / 3_600_000);
    const days = Math.floor(diff / 86_400_000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(new Date(iso));
  }

  categoryMeta(cat: NotificationCategory): { color: string; bg: string; icon: string } {
    const map: Record<NotificationCategory, { color: string; bg: string; icon: string }> = {
      billing: { color: '#2563eb', bg: '#eff6ff', icon: 'pi-credit-card' },
      security: { color: '#dc2626', bg: '#fef2f2', icon: 'pi-shield' },
      project: { color: '#7c3aed', bg: '#f5f3ff', icon: 'pi-briefcase' },
      team: { color: '#0891b2', bg: '#ecfeff', icon: 'pi-users' },
      workspace: { color: '#d97706', bg: '#fffbeb', icon: 'pi-th-large' },
      system: { color: '#475569', bg: '#f8fafc', icon: 'pi-info-circle' },
    };
    return map[cat];
  }
}
