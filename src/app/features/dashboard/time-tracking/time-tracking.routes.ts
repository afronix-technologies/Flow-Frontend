import { Routes } from '@angular/router';

export const TIME_TRACKING_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'summary',
    pathMatch: 'full',
  },
  {
    path: 'summary',
    loadComponent: () =>
      import('./summary-page/summary-page').then(
        (m) => m.SummaryPage,
      ),
  },
  {
    path: 'attendance',
    redirectTo: 'summary',
    pathMatch: 'full',
  },
  {
    path: 'quick-actions',
    loadComponent: () =>
      import('./quick-actions-page/quick-actions-page').then((m) => m.QuickActionsPage),
  },
  {
    path: 'upcoming-deadlines',
    loadComponent: () =>
      import('./upcoming-deadlines-page/upcoming-deadlines-page').then(
        (m) => m.UpcomingDeadlinesPage,
      ),
  },
  {
    path: 'leave',
    redirectTo: 'quick-actions',
    pathMatch: 'full',
  },
  {
    path: 'approvals',
    redirectTo: 'upcoming-deadlines',
    pathMatch: 'full',
  },
];
