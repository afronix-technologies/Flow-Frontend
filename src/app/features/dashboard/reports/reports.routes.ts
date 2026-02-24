import { Routes } from '@angular/router';

import { roleGuard } from '@core/guards/role.guard';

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
    canActivate: [roleGuard('ADMIN', 'OWNER')],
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
