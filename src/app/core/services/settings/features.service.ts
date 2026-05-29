import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { OrgFeature } from '@core/models/organization-settings.models';
import { CatalogueFeature, WorkspaceConfigKey } from '@core/models/billing.models';

/**
 * Workspace hierarchy is cumulative:
 *   time-tracking ⊂ project-management ⊂ workforce
 *
 * Features from a lower-tier config are INCLUDED (source: 'plan') for any
 * workspace that sits above it in the hierarchy. They must never appear
 * as add-on packs for those workspaces.
 */

// Ordered from lowest to highest tier — position = rank
const WORKSPACE_RANK: WorkspaceConfigKey[] = [
  'time-tracking',
  'project-management',
  'workforce',
];

// All features defined once; source/packId reflect their origin config
const ALL_FEATURES: CatalogueFeature[] = [
  // ── Time Tracking ──────────────────────────────────────────────────────────
  { key: 'start_stop_timer',         name: 'Start / Stop Timer',         description: 'One-click timer to log time against tasks in real time.',           sourceConfig: 'time-tracking',      minimumPlan: 'Starter',      enabled: true,  source: 'pack', packId: 'time-pack',      requiresUpgrade: false },
  { key: 'manual_time_entry',        name: 'Manual Time Entry',          description: 'Log hours retroactively with a manual time entry form.',            sourceConfig: 'time-tracking',      minimumPlan: 'Starter',      enabled: true,  source: 'pack', packId: 'time-pack',      requiresUpgrade: false },
  { key: 'basic_project_assignment', name: 'Project Time Assignment',    description: 'Allocate logged time directly to a project or task.',              sourceConfig: 'time-tracking',      minimumPlan: 'Starter',      enabled: true,  source: 'pack', packId: 'time-pack',      requiresUpgrade: false },
  { key: 'weekly_monthly_reports',   name: 'Weekly / Monthly Reports',   description: 'Auto-generated time reports broken down by week or month.',         sourceConfig: 'time-tracking',      minimumPlan: 'Starter',      enabled: true,  source: 'pack', packId: 'time-pack',      requiresUpgrade: false },

  // ── Project Management ─────────────────────────────────────────────────────
  { key: 'project_task_management',  name: 'Project & Task Management',  description: 'Create projects, assign tasks, and track delivery progress.',       sourceConfig: 'project-management', minimumPlan: 'Starter',      enabled: true,  source: 'pack', packId: undefined,        requiresUpgrade: false },
  { key: 'team_collaboration',       name: 'Team Collaboration',         description: 'Assign team members to projects and coordinate across departments.', sourceConfig: 'project-management', minimumPlan: 'Starter',      enabled: true,  source: 'pack', packId: undefined,        requiresUpgrade: false },
  { key: 'deadlines_priorities',     name: 'Deadlines & Priorities',     description: 'Set task due dates and priority levels to manage delivery risk.',    sourceConfig: 'project-management', minimumPlan: 'Starter',      enabled: true,  source: 'pack', packId: undefined,        requiresUpgrade: false },
  { key: 'performance_insights',     name: 'Performance Insights',       description: 'Team velocity, completion rates, and staff productivity metrics.',   sourceConfig: 'project-management', minimumPlan: 'Professional', enabled: true,  source: 'pack', packId: undefined,        requiresUpgrade: false },

  // ── Workforce ──────────────────────────────────────────────────────────────
  { key: 'attendance_tracking',      name: 'Attendance Tracking',        description: 'Mandatory clock in/out with daily attendance records.',             sourceConfig: 'workforce',          minimumPlan: 'Professional', enabled: false, source: 'pack', packId: 'workforce-pack', requiresUpgrade: false },
  { key: 'leave_management',         name: 'Leave Management',           description: 'Request, approve, and track employee leave and absences.',          sourceConfig: 'workforce',          minimumPlan: 'Professional', enabled: false, source: 'pack', packId: 'workforce-pack', requiresUpgrade: false },
  { key: 'shift_scheduling',         name: 'Shift Scheduling',           description: 'Build, publish, and manage shift rotas for your team.',             sourceConfig: 'workforce',          minimumPlan: 'Professional', enabled: false, source: 'pack', packId: 'workforce-pack', requiresUpgrade: false },
];

// Mock current workspace — replace with real API value when backend is ready
const MOCK_WORKSPACE: WorkspaceConfigKey = 'time-tracking';

function buildCatalogue(currentConfig: WorkspaceConfigKey): CatalogueFeature[] {
  const currentRank = WORKSPACE_RANK.indexOf(currentConfig);
  return ALL_FEATURES.map(f => {
    const featureRank = WORKSPACE_RANK.indexOf(f.sourceConfig);
    // Feature belongs to current config or a lower tier → included in plan
    const includedInPlan = featureRank <= currentRank;
    return {
      ...f,
      source:  includedInPlan ? 'plan' : 'pack',
      packId:  includedInPlan ? undefined : f.packId,
    } as CatalogueFeature;
  });
}

// Mutable working copy for mock toggle support
let MOCK_CATALOGUE = buildCatalogue(MOCK_WORKSPACE);

@Injectable({ providedIn: 'root' })
export class FeaturesService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiUrl;

  getFeatures(orgId: string): Observable<OrgFeature[]> {
    return this.http.get<OrgFeature[]>(`${this.baseUrl}/organizations/${orgId}/features`);
  }

  toggleFeature(orgId: string, featureKey: string, enabled: boolean): Observable<OrgFeature> {
    return this.http.patch<OrgFeature>(
      `${this.baseUrl}/organizations/${orgId}/features/${featureKey}`,
      { enabled },
    );
  }

  getCatalogue(_orgId: string): Observable<CatalogueFeature[]> {
    return of(MOCK_CATALOGUE);
  }

  toggleCatalogueFeature(_orgId: string, key: string, enabled: boolean): Observable<CatalogueFeature> {
    const feat = MOCK_CATALOGUE.find(f => f.key === key)!;
    feat.enabled = enabled;
    return of({ ...feat });
  }
}
