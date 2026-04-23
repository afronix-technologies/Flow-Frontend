import { Routes } from '@angular/router';

import { roleGuard } from '@core/guards/role.guard';

export const PROJECTS_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'overview',
    pathMatch: 'full',
  },
  {
    path: 'overview',
    loadComponent: () =>
      import('./overview-page/overview-page').then((m) => m.ProjectOverviewPage),
  },
  {
    path: 'tasks',
    loadComponent: () =>
      import('./task-management-page/task-management-page').then(
        (m) => m.TaskManagementPage,
      ),
  },
  {
    path: 'calendar',
    loadComponent: () =>
      import('./calendar-page/calendar-page').then((m) => m.CalendarPage),
  },
  {
    path: 'create',
    canActivate: [roleGuard('ADMIN', 'OWNER', 'HR')],
    loadComponent: () =>
      import('./create-page/create-page').then((m) => m.ProjectCreatePage),
  },
  {
    path: ':id/edit',
    canActivate: [roleGuard('ADMIN', 'OWNER', 'HR')],
    loadComponent: () =>
      import('./create-page/create-page').then((m) => m.ProjectCreatePage),
  },
  {
    path: 'reports',
    canActivate: [roleGuard('ADMIN', 'OWNER', 'HR', 'MANAGER')],
    loadComponent: () =>
      import('./reports-page/reports-page').then((m) => m.ProjectReportsPage),
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./project-details-page/project-details-page').then(
        (m) => m.ProjectDetailsPage,
      ),
  },
];
