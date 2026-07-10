import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { signal, computed } from '@angular/core';
import { vi } from 'vitest';

import { AnnouncementsPage } from './announcements-page';
import { NotificationService } from '@core/services/notification.service';
import { AppNotification } from '@core/models/notification.models';

function makeNotification(overrides: Partial<AppNotification>): AppNotification {
  return {
    id: 'x1',
    category: 'system',
    priority: 'normal',
    title: 'Title',
    body: 'Body',
    read: false,
    timestamp: new Date().toISOString(),
    ...overrides,
  };
}

describe('AnnouncementsPage', () => {
  let component: AnnouncementsPage;
  let fixture: ComponentFixture<AnnouncementsPage>;
  let notifications: ReturnType<typeof signal<AppNotification[]>>;
  let serviceStub: {
    all: () => AppNotification[];
    unreadCount: () => number;
    markRead: (id: string) => void;
    markAllRead: () => void;
  };

  beforeEach(async () => {
    notifications = signal<AppNotification[]>([
      makeNotification({ id: 'n1', category: 'billing', read: false, timestamp: new Date().toISOString() }),
      makeNotification({ id: 'n2', category: 'security', read: false, timestamp: new Date().toISOString() }),
      makeNotification({ id: 'n3', category: 'billing', read: true, timestamp: new Date(Date.now() - 86_400_000 * 10).toISOString() }),
    ]);

    serviceStub = {
      all: notifications,
      unreadCount: computed(() => notifications().filter(n => !n.read).length),
      markRead: (id: string) => {
        notifications.update(list => list.map(n => n.id === id ? { ...n, read: true } : n));
      },
      markAllRead: () => {
        notifications.update(list => list.map(n => ({ ...n, read: true })));
      },
    };

    await TestBed.configureTestingModule({
      imports: [AnnouncementsPage],
      providers: [
        provideRouter([]),
        { provide: NotificationService, useValue: serviceStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AnnouncementsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should default the active tab to "all"', () => {
    expect(component.activeTab()).toBe('all');
  });

  it('should list all defined filter tabs', () => {
    expect(component.tabs.map(t => t.id)).toEqual([
      'all', 'billing', 'security', 'project', 'team', 'workspace', 'system',
    ]);
  });

  describe('unread', () => {
    it('should reflect the service unread count', () => {
      expect(component.unread()).toBe(2);
    });

    it('should update after marking a notification as read', () => {
      component.markRead(notifications()[0]);
      fixture.detectChanges();
      expect(component.unread()).toBe(1);
    });
  });

  describe('tabUnread', () => {
    it('should count unread items per category and overall', () => {
      const counts = component.tabUnread();
      expect(counts['all']).toBe(2);
      expect(counts['billing']).toBe(1);
      expect(counts['security']).toBe(1);
      expect(counts['project']).toBeUndefined();
    });
  });

  describe('groups', () => {
    it('should bucket notifications by date and filter empty buckets', () => {
      const groups = component.groups();
      const labels = groups.map(g => g.label);
      expect(labels).toContain('Today');
      expect(labels).toContain('Earlier');
      expect(labels).not.toContain('Yesterday');
    });

    it('should only include notifications matching the active tab filter', () => {
      component.activeTab.set('security');
      fixture.detectChanges();

      const all = component.groups().flatMap(g => g.items);
      expect(all.every(n => n.category === 'security')).toBe(true);
      expect(all.length).toBe(1);
    });
  });

  describe('hasAny', () => {
    it('should be true when the filtered list is non-empty', () => {
      expect(component.hasAny()).toBe(true);
    });

    it('should be false when a category filter matches nothing', () => {
      component.activeTab.set('team');
      fixture.detectChanges();
      expect(component.hasAny()).toBe(false);
    });
  });

  describe('markRead', () => {
    it('should mark an unread notification as read via the service', () => {
      const spy = vi.spyOn(serviceStub, 'markRead');
      component.markRead(notifications()[0]);
      expect(spy).toHaveBeenCalledWith('n1');
    });

    it('should not call the service for an already-read notification', () => {
      const spy = vi.spyOn(serviceStub, 'markRead');
      component.markRead(notifications()[2]);
      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('markAllRead', () => {
    it('should delegate to the service', () => {
      const spy = vi.spyOn(serviceStub, 'markAllRead');
      component.markAllRead();
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('relativeTime', () => {
    it('should return "Just now" for very recent timestamps', () => {
      expect(component.relativeTime(new Date().toISOString())).toBe('Just now');
    });

    it('should return minutes-ago for timestamps under an hour old', () => {
      const iso = new Date(Date.now() - 5 * 60_000).toISOString();
      expect(component.relativeTime(iso)).toBe('5m ago');
    });

    it('should return hours-ago for timestamps under a day old', () => {
      const iso = new Date(Date.now() - 3 * 3_600_000).toISOString();
      expect(component.relativeTime(iso)).toBe('3h ago');
    });

    it('should return days-ago for timestamps under a week old', () => {
      const iso = new Date(Date.now() - 2 * 86_400_000).toISOString();
      expect(component.relativeTime(iso)).toBe('2d ago');
    });

    it('should return a formatted date for timestamps a week or older', () => {
      const iso = new Date(Date.now() - 10 * 86_400_000).toISOString();
      expect(component.relativeTime(iso)).not.toMatch(/ago|Just now/);
    });
  });

  describe('categoryMeta', () => {
    it('should return color/bg/icon metadata for every known category', () => {
      const categories: AppNotification['category'][] = [
        'billing', 'security', 'project', 'team', 'workspace', 'system',
      ];
      categories.forEach(cat => {
        const meta = component.categoryMeta(cat);
        expect(meta.color).toBeTruthy();
        expect(meta.bg).toBeTruthy();
        expect(meta.icon).toBeTruthy();
      });
    });
  });
});
