export interface TeamManager {
  id: string;
  fullName: string;
  roleTitle: string;
  email: string;
  avatarColor: string;
}

export interface DepartmentMemberPreview {
  id: string;
  fullName: string;
  avatarColor: string;
}

export type DepartmentStatus = 'active' | 'suspended';

export interface Department {
  id: string;
  name: string;
  description?: string;
  status?: DepartmentStatus;
  manager: TeamManager;
  membersCount: number;
  activeProjectsCount: number;
  weeklyHours: number;
  membersPreview: DepartmentMemberPreview[];
  extraMembersCount: number;
  createdAt: string;
}

export interface CreateDepartmentDto {
  name: string;
  managerId: string;
  description?: string;
}

export interface UpdateDepartmentStatusDto {
  status: DepartmentStatus;
}

// ─────────────────────────────────────────────────────────────
// Team Members
// ─────────────────────────────────────────────────────────────

export type TeamMemberStatus = 'pending_invite' | 'active' | 'inactive';

export type UserRole = 'staff' | 'manager' | 'administration' | 'team-lead';

export interface NotificationSettings {
  taskAssignments: boolean;
  deadlineReminders: boolean;
  dailySummary: boolean;
  weeklyReport: boolean;
  teamUpdates: boolean;
}

export interface TeamMember {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  departmentId: string;
  departmentName: string;
  userRole: UserRole;
  projectAccess: string;
  notificationSettings: NotificationSettings;
  status: TeamMemberStatus;
  createdAt: string;
}

export interface CreateTeamMemberDto {
  fullName: string;
  phone: string;
  email: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  departmentId?: string;
  userRole: UserRole;
  projectAccess?: string;
  notificationSettings?: Partial<NotificationSettings>;
}
