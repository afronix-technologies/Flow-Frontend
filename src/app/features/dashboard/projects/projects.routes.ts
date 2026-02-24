import { Routes } from '@angular/router';

export const PROJECTS_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'tasks',
    pathMatch: 'full',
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
];
