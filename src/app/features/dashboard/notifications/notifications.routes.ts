import { Routes } from '@angular/router';

export const NOTIFICATIONS_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'announcements',
    pathMatch: 'full',
  },
  {
    path: 'announcements',
    loadComponent: () =>
      import('./announcements-page/announcements-page').then(
        (m) => m.AnnouncementsPage,
      ),
  },
];
