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

export interface Department {
  id: string;
  name: string;
  description?: string;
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
