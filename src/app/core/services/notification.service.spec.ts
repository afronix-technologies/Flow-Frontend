import { TestBed } from '@angular/core/testing';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(NotificationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should expose the seeded mock notifications via all()', () => {
    const all = service.all();
    expect(all.length).toBeGreaterThan(0);
    expect(all[0].id).toBe('n1');
  });

  it('should compute unreadCount from the initial data set', () => {
    const expectedUnread = service.all().filter(n => !n.read).length;
    expect(service.unreadCount()).toBe(expectedUnread);
    expect(service.unreadCount()).toBeGreaterThan(0);
  });

  describe('markRead', () => {
    it('should mark a single unread notification as read', () => {
      const target = service.all().find(n => !n.read)!;
      expect(target.read).toBe(false);

      service.markRead(target.id);

      const updated = service.all().find(n => n.id === target.id)!;
      expect(updated.read).toBe(true);
    });

    it('should decrement unreadCount after marking one as read', () => {
      const before = service.unreadCount();
      const target = service.all().find(n => !n.read)!;

      service.markRead(target.id);

      expect(service.unreadCount()).toBe(before - 1);
    });

    it('should not change any other notification when marking one as read', () => {
      const target = service.all().find(n => !n.read)!;
      const othersBefore = service.all().filter(n => n.id !== target.id);

      service.markRead(target.id);

      const othersAfter = service.all().filter(n => n.id !== target.id);
      othersAfter.forEach((n, i) => expect(n.read).toBe(othersBefore[i].read));
    });

    it('should be a no-op when given an id that does not exist', () => {
      const before = service.all();
      const beforeUnread = service.unreadCount();

      service.markRead('does-not-exist');

      expect(service.all()).toEqual(before);
      expect(service.unreadCount()).toBe(beforeUnread);
    });

    it('should be idempotent when called twice on the same id', () => {
      const target = service.all().find(n => !n.read)!;

      service.markRead(target.id);
      const afterFirst = service.unreadCount();
      service.markRead(target.id);

      expect(service.unreadCount()).toBe(afterFirst);
    });
  });

  describe('markAllRead', () => {
    it('should mark every notification as read', () => {
      service.markAllRead();

      expect(service.all().every(n => n.read)).toBe(true);
    });

    it('should bring unreadCount to zero', () => {
      service.markAllRead();

      expect(service.unreadCount()).toBe(0);
    });

    it('should preserve the number and identity of notifications', () => {
      const idsBefore = service.all().map(n => n.id).sort();

      service.markAllRead();

      const idsAfter = service.all().map(n => n.id).sort();
      expect(idsAfter).toEqual(idsBefore);
    });
  });
});
