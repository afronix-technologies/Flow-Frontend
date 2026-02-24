/**
 * Dashboard Layout Component
 *
 * Top-level layout wrapper for the dashboard module.
 * Renders the sidebar on the left and a `<router-outlet>` for
 * child page content on the right.
 *
 * This component is used as the parent route component for
 * all `/dashboard/**` routes.
 *
 * @example Route usage:
 * ```typescript
 * {
 *   path: '',
 *   component: DashboardLayout,
 *   children: [
 *     { path: '', component: DashboardPage },
 *   ],
 * }
 * ```
 */

import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { SidebarShell } from '@shared/ui/sidebar-shell/sidebar-shell';
import { DashboardHeader } from '@shared/ui/dashboard-header/dashboard-header';

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarShell, DashboardHeader],
  templateUrl: './dashboard-layout.html',
  styleUrl: './dashboard-layout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardLayout {}
