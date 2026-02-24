import { Routes } from '@angular/router';

import { roleGuard } from '@core/guards/role.guard';

export const TEAMS_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'general',
    pathMatch: 'full',
  },
  {
    path: 'general',
    loadComponent: () =>
      import('./general-page/general-page').then((m) => m.TeamsGeneralPage),
  },
  {
    path: 'work-policies',
    canActivate: [roleGuard('ADMIN', 'OWNER')],
    loadComponent: () =>
      import('./work-policies-page/work-policies-page').then(
        (m) => m.TeamsWorkPoliciesPage,
      ),
  },
  {
    path: 'features',
    canActivate: [roleGuard('ADMIN', 'OWNER')],
    loadComponent: () =>
      import('./features-page/features-page').then((m) => m.TeamsFeaturesPage),
  },
  {
    path: 'privacy',
    canActivate: [roleGuard('ADMIN', 'OWNER')],
    loadComponent: () =>
      import('./privacy-page/privacy-page').then((m) => m.TeamsPrivacyPage),
  },
  {
    path: 'employees',
    canActivate: [roleGuard('ADMIN', 'OWNER', 'MANAGER')],
    loadComponent: () =>
      import('./employees-page/employees-page').then((m) => m.EmployeesPage),
  },
  {
    path: 'departments',
    canActivate: [roleGuard('ADMIN', 'OWNER', 'MANAGER')],
    loadComponent: () =>
      import('./departments-page/departments-page').then(
        (m) => m.DepartmentsPage,
      ),
  },
];
