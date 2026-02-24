import { Routes } from '@angular/router';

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
    loadComponent: () =>
      import('./work-policies-page/work-policies-page').then(
        (m) => m.TeamsWorkPoliciesPage,
      ),
  },
  {
    path: 'features',
    loadComponent: () =>
      import('./features-page/features-page').then((m) => m.TeamsFeaturesPage),
  },
  {
    path: 'privacy',
    loadComponent: () =>
      import('./privacy-page/privacy-page').then((m) => m.TeamsPrivacyPage),
  },
  {
    path: 'employees',
    loadComponent: () =>
      import('./employees-page/employees-page').then((m) => m.EmployeesPage),
  },
  {
    path: 'departments',
    loadComponent: () =>
      import('./departments-page/departments-page').then(
        (m) => m.DepartmentsPage,
      ),
  },
];
