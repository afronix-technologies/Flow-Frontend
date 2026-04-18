import { Routes } from '@angular/router';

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
    path: ':id',
    loadComponent: () =>
      import('./project-details-page/project-details-page').then(
        (m) => m.ProjectDetailsPage,
      ),
  },
];
