export type NotificationCategory =
  | 'system'
  | 'billing'
  | 'workspace'
  | 'team'
  | 'project'
  | 'security';

export type NotificationPriority = 'high' | 'normal' | 'low';

export interface AppNotification {
  id: string;
  category: NotificationCategory;
  priority: NotificationPriority;
  title: string;
  body: string;
  read: boolean;
  timestamp: string; // ISO 8601
  actionLabel?: string;
  actionRoute?: string;
  avatarInitials?: string;
  avatarColor?: string;
}
