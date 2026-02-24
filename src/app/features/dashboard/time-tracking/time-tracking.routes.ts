import { Routes } from '@angular/router';

import { roleGuard } from '@core/guards/role.guard';

export const TIME_TRACKING_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'attendance',
    pathMatch: 'full',
  },
  {
    path: 'attendance',
    loadComponent: () =>
      import('./attendance-page/attendance-page').then(
        (m) => m.AttendancePage,
      ),
  },
  {
    path: 'leave',
    loadComponent: () =>
      import('./leave-page/leave-page').then((m) => m.LeavePage),
  },
  {
    path: 'approvals',
    canActivate: [roleGuard('ADMIN', 'OWNER', 'MANAGER')],
    loadComponent: () =>
      import('./approvals-page/approvals-page').then((m) => m.ApprovalsPage),
  },
];
