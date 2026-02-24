import { Routes } from '@angular/router';

export const REPORTS_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'analytics',
    pathMatch: 'full',
  },
  {
    path: 'analytics',
    loadComponent: () =>
      import('./analytics-page/analytics-page').then((m) => m.AnalyticsPage),
  },
  {
    path: 'documents',
    loadComponent: () =>
      import('./documents-page/documents-page').then((m) => m.DocumentsPage),
  },
  {
    path: 'performance',
    loadComponent: () =>
      import('./performance-page/performance-page').then(
        (m) => m.PerformancePage,
      ),
  },
];
