import { Routes } from '@angular/router';

export const SETTINGS_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'general',
    pathMatch: 'full',
  },
  {
    path: 'general',
    loadComponent: () =>
      import('./general-settings-page/general-settings-page').then(
        (m) => m.GeneralSettingsPage,
      ),
  },
  {
    path: 'work-policies',
    loadComponent: () =>
      import('./work-policies-page/work-policies-page').then(
        (m) => m.WorkPoliciesPage,
      ),
  },
  {
    path: 'features',
    loadComponent: () =>
      import('./features-page/features-page').then((m) => m.FeaturesPage),
  },
  {
    path: 'privacy',
    loadComponent: () =>
      import('./privacy-page/privacy-page').then((m) => m.PrivacyPage),
  },
  {
    path: 'profile',
    loadComponent: () =>
      import('./general-settings-page/general-settings-page').then(
        (m) => m.GeneralSettingsPage,
      ),
  },
];
