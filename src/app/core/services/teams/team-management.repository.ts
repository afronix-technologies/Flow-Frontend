import { inject, Injectable, InjectionToken } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  CreateDepartmentDto,
  CreateTeamMemberDto,
  Department,
  DepartmentStatus,
  TeamMember,
  TeamManager,
  UpdateDepartmentStatusDto,
} from '@core/models/team-management.models';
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
    factory: () => inject(ApiTeamManagementRepository),
  },
);
