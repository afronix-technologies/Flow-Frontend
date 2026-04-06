import { inject, Injectable } from '@angular/core';

import {
  CreateDepartmentDto,
  Department,
  TeamManager,
} from '@core/models/team-management.models';
import {
  TEAM_MANAGEMENT_REPOSITORY,
  TeamManagementRepository,
} from './team-management.repository';
import { Observable } from 'rxjs';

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
}
