import { inject, Injectable, InjectionToken } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, delay, of } from 'rxjs';

import {
  CreateDepartmentDto,
  CreateTeamMemberDto,
  Department,
  DepartmentStatus,
  TeamMember,
  TeamManager,
  UpdateDepartmentStatusDto,
} from '@core/models/team-management.models';
import {
  DEPARTMENTS_MOCK,
  TEAM_MANAGERS_MOCK,
} from '@core/data/team-management-mock-data';
import { environment } from '../../../../environments/environment';

export abstract class TeamManagementRepository {
  abstract listDepartments(orgId: string): Observable<Department[]>;
  abstract listManagers(orgId: string): Observable<TeamManager[]>;
  abstract createDepartment(orgId: string, payload: CreateDepartmentDto): Observable<Department>;
  abstract updateDepartmentStatus(orgId: string, departmentId: string, dto: UpdateDepartmentStatusDto): Observable<{ id: string; status: DepartmentStatus }>;
  abstract createMember(orgId: string, dto: CreateTeamMemberDto): Observable<TeamMember>;
  abstract getMembersByDepartment(orgId: string, departmentId: string): Observable<TeamMember[]>;
}

@Injectable({ providedIn: 'root' })
export class MockTeamManagementRepository implements TeamManagementRepository {
  private readonly managers = structuredClone(TEAM_MANAGERS_MOCK);
  private departments = structuredClone(DEPARTMENTS_MOCK);
  private members: TeamMember[] = [];

  listDepartments(_orgId: string): Observable<Department[]> {
    return of(structuredClone(this.departments)).pipe(delay(180));
  }

  listManagers(_orgId: string): Observable<TeamManager[]> {
    return of(structuredClone(this.managers)).pipe(delay(120));
  }

  createDepartment(_orgId: string, payload: CreateDepartmentDto): Observable<Department> {
    const manager = this.managers.find((item) => item.id === payload.managerId);

    if (!manager) {
      throw new Error('Manager not found.');
    }

    const department: Department = {
      id: crypto.randomUUID(),
      name: payload.name.trim(),
      description: payload.description?.trim() || undefined,
      status: 'active',
      manager,
      membersCount: 0,
      activeProjectsCount: 0,
      weeklyHours: 0,
      membersPreview: [],
      extraMembersCount: 0,
      createdAt: new Date().toISOString(),
    };

    this.departments = [department, ...this.departments];

    return of(structuredClone(department)).pipe(delay(180));
  }

  updateDepartmentStatus(
    _orgId: string,
    departmentId: string,
    dto: UpdateDepartmentStatusDto,
  ): Observable<{ id: string; status: DepartmentStatus }> {
    const idx = this.departments.findIndex((d) => d.id === departmentId);
    if (idx === -1) throw new Error(`Department ${departmentId} not found`);
    this.departments[idx] = { ...this.departments[idx], status: dto.status };
    return of({ id: departmentId, status: dto.status }).pipe(delay(150));
  }

  createMember(_orgId: string, dto: CreateTeamMemberDto): Observable<TeamMember> {
    const dept = this.departments.find((d) => d.id === dto.departmentId);
    const member: TeamMember = {
      id: crypto.randomUUID(),
      fullName: dto.fullName,
      phone: dto.phone,
      email: dto.email,
      dateOfBirth: dto.dateOfBirth,
      gender: dto.gender,
      address: dto.address,
      departmentId: dto.departmentId ?? '',
      departmentName: dept?.name ?? '',
      userRole: dto.userRole,
      projectAccess: dto.projectAccess ?? '',
      notificationSettings: {
        taskAssignments: true,
        deadlineReminders: true,
        dailySummary: true,
        weeklyReport: false,
        teamUpdates: false,
        ...dto.notificationSettings,
      },
      status: 'pending_invite',
      createdAt: new Date().toISOString(),
    };
    this.members = [member, ...this.members];
    return of(structuredClone(member)).pipe(delay(200));
  }

  getMembersByDepartment(_orgId: string, departmentId: string): Observable<TeamMember[]> {
    const filtered = this.members.filter((m) => m.departmentId === departmentId);
    return of(structuredClone(filtered)).pipe(delay(150));
  }
}

@Injectable({ providedIn: 'root' })
export class ApiTeamManagementRepository implements TeamManagementRepository {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/organizations`;

  listDepartments(orgId: string): Observable<Department[]> {
    return this.http.get<Department[]>(`${this.baseUrl}/${orgId}/departments`);
  }

  listManagers(orgId: string): Observable<TeamManager[]> {
    return this.http.get<TeamManager[]>(`${this.baseUrl}/${orgId}/department-managers`);
  }

  createDepartment(orgId: string, payload: CreateDepartmentDto): Observable<Department> {
    return this.http.post<Department>(`${this.baseUrl}/${orgId}/departments`, payload);
  }

  updateDepartmentStatus(
    orgId: string,
    departmentId: string,
    dto: UpdateDepartmentStatusDto,
  ): Observable<{ id: string; status: DepartmentStatus }> {
    return this.http.patch<{ id: string; status: DepartmentStatus }>(
      `${this.baseUrl}/${orgId}/departments/${departmentId}/status`,
      dto,
    );
  }

  createMember(orgId: string, dto: CreateTeamMemberDto): Observable<TeamMember> {
    return this.http.post<TeamMember>(`${this.baseUrl}/${orgId}/members`, dto);
  }

  getMembersByDepartment(orgId: string, departmentId: string): Observable<TeamMember[]> {
    return this.http.get<TeamMember[]>(`${this.baseUrl}/${orgId}/departments/${departmentId}/members`);
  }
}

export const TEAM_MANAGEMENT_REPOSITORY = new InjectionToken<TeamManagementRepository>(
  'TEAM_MANAGEMENT_REPOSITORY',
  {
    providedIn: 'root',
    factory: () => inject(MockTeamManagementRepository),
  },
);
