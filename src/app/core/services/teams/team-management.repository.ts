import { inject, Injectable, InjectionToken } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, delay, of } from 'rxjs';

import {
  CreateDepartmentDto,
  Department,
  TeamManager,
} from '@core/models/team-management.models';
import {
  DEPARTMENTS_MOCK,
  TEAM_MANAGERS_MOCK,
} from '@core/data/team-management-mock-data';
import { environment } from '../../../../environments/environment';

export abstract class TeamManagementRepository {
  abstract listDepartments(orgId: string): Observable<Department[]>;
  abstract listManagers(orgId: string): Observable<TeamManager[]>;
  abstract createDepartment(
    orgId: string,
    payload: CreateDepartmentDto,
  ): Observable<Department>;
}

@Injectable({ providedIn: 'root' })
export class MockTeamManagementRepository implements TeamManagementRepository {
  private readonly managers = structuredClone(TEAM_MANAGERS_MOCK);
  private departments = structuredClone(DEPARTMENTS_MOCK);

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
}

export const TEAM_MANAGEMENT_REPOSITORY = new InjectionToken<TeamManagementRepository>(
  'TEAM_MANAGEMENT_REPOSITORY',
  {
    providedIn: 'root',
    factory: () => inject(MockTeamManagementRepository),
  },
);
