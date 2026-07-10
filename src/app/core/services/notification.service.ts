import { Injectable, signal, computed } from '@angular/core';
import { AppNotification } from '@core/models/notification.models';

const MOCK: AppNotification[] = [
  // ── Today ───────────────────────────────────────────────────────────────────
  {
    id: 'n1',
    category: 'billing',
    priority: 'high',
    title: 'Your Free plan is nearing its seat limit',
    body: 'You are using 2 of 3 available seats. Upgrade to Starter to add more team members.',
    read: false,
    timestamp: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    actionLabel: 'View billing',
    actionRoute: '/dashboard/settings/billing',
  },
  {
    id: 'n2',
    category: 'security',
    priority: 'high',
    title: 'New login from an unrecognised device',
    body: 'A sign-in was detected from Chrome on Windows in Lagos, Nigeria. If this was not you, secure your account immediately.',
    read: false,
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    actionLabel: 'Review activity',
    actionRoute: '/dashboard/settings/security',
  },
  {
    id: 'n3',
    category: 'project',
    priority: 'normal',
    title: 'Task assigned to you',
    body: 'Chidi Okafor assigned you "Design system audit" in the Afronix Rebrand project.',
    read: false,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    actionLabel: 'View task',
    actionRoute: '/dashboard/projects',
    avatarInitials: 'CO',
    avatarColor: '#7c3aed',
  },
  {
    id: 'n4',
    category: 'team',
    priority: 'normal',
    title: 'Amara Nwosu joined your workspace',
    body: 'Amara has accepted the invitation and joined as a Member.',
    read: false,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    avatarInitials: 'AN',
    avatarColor: '#0891b2',
  },

  // ── Yesterday ───────────────────────────────────────────────────────────────
  {
    id: 'n5',
    category: 'workspace',
    priority: 'normal',
    title: 'Workspace configuration updated',
    body: 'Your organisation\'s workspace was changed to Project Management by John Ossai.',
    read: true,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
    actionLabel: 'View settings',
    actionRoute: '/dashboard/settings/general',
  },
  {
    id: 'n6',
    category: 'project',
    priority: 'low',
    title: 'Project deadline approaching',
    body: '"Q2 Product Roadmap" is due in 2 days. 4 tasks are still open.',
    read: true,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(),
    actionLabel: 'View project',
    actionRoute: '/dashboard/projects',
  },
  {
    id: 'n7',
    category: 'team',
    priority: 'low',
    title: 'Leave request submitted',
    body: 'Emeka Eze submitted a leave request for 3 days starting 2 June 2026.',
    read: true,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(),
    avatarInitials: 'EE',
    avatarColor: '#059669',
  },
  {
    id: 'n8',
    category: 'system',
    priority: 'normal',
    title: 'Scheduled maintenance — 2 June 2026',
    body: 'Flow will be unavailable for approximately 30 minutes on 2 June 2026 between 02:00 and 02:30 WAT for infrastructure maintenance.',
    read: true,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 33).toISOString(),
  },

  // ── Earlier ──────────────────────────────────────────────────────────────────
  {
    id: 'n9',
    category: 'billing',
    priority: 'normal',
    title: 'Invoice #inv_003 is available',
    body: 'Your invoice for May 2025 ($96.00) is ready to download.',
    read: true,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
    actionLabel: 'Download invoice',
    actionRoute: '/dashboard/settings/billing',
  },
  {
    id: 'n10',
    category: 'security',
    priority: 'normal',
    title: 'Two-factor authentication enabled',
    body: 'Two-factor authentication was successfully enabled for your account.',
    read: true,
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(),
  },
];

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly _items = signal<AppNotification[]>(MOCK);

  readonly all = this._items.asReadonly();

  readonly unreadCount = computed(() => this._items().filter(n => !n.read).length);

  markRead(id: string): void {
    this._items.update(list =>
      list.map(n => n.id === id ? { ...n, read: true } : n)
    );
  }

  markAllRead(): void {
    this._items.update(list => list.map(n => ({ ...n, read: true })));
  }
}
