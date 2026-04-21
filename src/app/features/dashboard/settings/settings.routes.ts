import { Routes } from '@angular/router';

import { roleGuard } from '@core/guards/role.guard';

export const SETTINGS_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'general',
    pathMatch: 'full',
  },
  {
    path: 'general',
    loadComponent: () =>
      import('./general-settings-page/general-settings-page').then((m) => m.GeneralSettingsPage),
  },
  {
    path: 'work-policies',
    canActivate: [roleGuard('ADMIN', 'OWNER')],
    loadComponent: () =>
      import('./work-policies-page/work-policies-page').then((m) => m.WorkPoliciesPage),
  },
  {
    path: 'features',
    canActivate: [roleGuard('ADMIN', 'OWNER')],
    loadComponent: () => import('./features-page/features-page').then((m) => m.FeaturesPage),
  },
  {
    path: 'teams-management',
    canActivate: [roleGuard('ADMIN', 'OWNER', 'MANAGER')],
    loadComponent: () =>
      import('../teams/departments-page/departments-page').then((m) => m.DepartmentsPage),
  },
  {
    path: 'project-management',
    redirectTo: '/dashboard/projects/overview',
    pathMatch: 'full',
  },
  {
    path: 'project-management/create',
    redirectTo: '/dashboard/projects/create',
    pathMatch: 'full',
  },
  {
    path: 'project-management/reports',
    redirectTo: '/dashboard/projects/reports',
    pathMatch: 'full',
  },
  {
    path: 'privacy',
    loadComponent: () => import('./privacy-page/privacy-page').then((m) => m.PrivacyPage),
  },
  {
    path: 'profile',
    loadComponent: () =>
      import('./general-settings-page/general-settings-page').then((m) => m.GeneralSettingsPage),
  },
];
