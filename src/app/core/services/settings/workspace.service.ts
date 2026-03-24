import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { WorkspacePackageConfig, OrgWorkspace } from '@core/models/organization-settings.models';

@Injectable({ providedIn: 'root' })
export class WorkspaceService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  getWorkspaceConfigs(): Observable<WorkspacePackageConfig[]> {
    return this.http.get<WorkspacePackageConfig[]>(`${this.baseUrl}/workspaces/configs`);
  }

  getOrgWorkspace(orgId: string): Observable<OrgWorkspace> {
    return this.http.get<OrgWorkspace>(`${this.baseUrl}/organizations/${orgId}/workspace`);
  }

  setOrgWorkspace(orgId: string, packageKey: string): Observable<OrgWorkspace> {
    return this.http.post<OrgWorkspace>(`${this.baseUrl}/organizations/${orgId}/workspace`, { packageKey });
  }
}
