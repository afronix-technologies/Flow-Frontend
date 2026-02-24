import { Routes } from '@angular/router';
import { DashboardLayout } from './dashboard-layout/dashboard-layout';
import { DashboardPage } from './dashboard-page';

import { authGuard } from '@core/guards/auth.guard';
import { roleGuard } from '@core/guards/role.guard';

export const DASHBOARD_ROUTES: Routes = [
  {
    path: '',
    component: DashboardLayout,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        component: DashboardPage,
      },
      {
        path: 'teams',
        loadChildren: () =>
          import('./teams/teams.routes').then((m) => m.TEAMS_ROUTES),
      },
      {
        path: 'projects',
        loadChildren: () =>
          import('./projects/projects.routes').then((m) => m.PROJECTS_ROUTES),
      },
      {
        path: 'reports',
        loadChildren: () =>
          import('./reports/reports.routes').then((m) => m.REPORTS_ROUTES),
      },
      {
        path: 'time-tracking',
        loadChildren: () =>
          import('./time-tracking/time-tracking.routes').then(
            (m) => m.TIME_TRACKING_ROUTES,
          ),
      },
      {
        path: 'payroll',
        canActivate: [roleGuard('ADMIN', 'OWNER')],
        loadComponent: () =>
          import('./payroll/payroll-page/payroll-page').then(
            (m) => m.PayrollPage,
          ),
      },
      {
        path: 'notifications',
        loadChildren: () =>
          import('./notifications/notifications.routes').then(
            (m) => m.NOTIFICATIONS_ROUTES,
          ),
      },
      {
        path: 'settings',
        loadChildren: () =>
          import('./settings/settings.routes').then((m) => m.SETTINGS_ROUTES),
      },
      {
        path: 'sync',
        canActivate: [roleGuard('ADMIN', 'OWNER')],
        loadComponent: () =>
          import('./sync/sync-page/sync-page').then((m) => m.SyncPage),
      },
    ],
  },
];
