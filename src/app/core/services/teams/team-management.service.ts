import { inject, Injectable } from '@angular/core';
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
import {
  TEAM_MANAGEMENT_REPOSITORY,
  TeamManagementRepository,
} from './team-management.repository';

@Injectable({ providedIn: 'root' })
export class TeamManagementService {
  private readonly repository = inject<TeamManagementRepository>(TEAM_MANAGEMENT_REPOSITORY);

  getDepartments(orgId: string): Observable<Department[]> {
    return this.repository.listDepartments(orgId);
  }

  getManagers(orgId: string): Observable<TeamManager[]> {
    return this.repository.listManagers(orgId);
  }

  createDepartment(orgId: string, payload: CreateDepartmentDto): Observable<Department> {
    return this.repository.createDepartment(orgId, payload);
  }

  updateDepartmentStatus(
    orgId: string,
    departmentId: string,
    status: DepartmentStatus,
  ): Observable<{ id: string; status: DepartmentStatus }> {
    const dto: UpdateDepartmentStatusDto = { status };
    return this.repository.updateDepartmentStatus(orgId, departmentId, dto);
  }

  createMember(orgId: string, dto: CreateTeamMemberDto): Observable<TeamMember> {
    return this.repository.createMember(orgId, dto);
  }

  getMembersByDepartment(orgId: string, departmentId: string): Observable<TeamMember[]> {
    return this.repository.getMembersByDepartment(orgId, departmentId);
  }
}
