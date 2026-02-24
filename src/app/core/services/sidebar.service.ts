/**
 * Sidebar Navigation Service
 *
 * Provides the sidebar configuration for the current user.
 * Currently returns mock data — swap to real HTTP call when the
 * backend endpoint is ready.
 *
 * ## How to swap in the real endpoint:
 *
 * 1. Inject `HttpClient` (already imported below)
 * 2. Replace the body of `getNavigation()` with:
 *    ```typescript
 *    return this.http.get<SidebarConfig>(`${environment.apiUrl}/sidebar/config`);
 *    ```
 * 3. Remove the mock data import
 *
 * @example
 * ```typescript
 * const sidebarService = inject(SidebarService);
 * sidebarService.getNavigation().subscribe(config => { ... });
 * ```
 */

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';

import { SidebarConfig } from '@core/models/sidebar.models';
import { getSidebarConfigByRole } from '@core/data/sidebar-mock-data';
import { AuthService } from '@core/services/auth.service';

@Injectable({
  providedIn: 'root',
})
export class SidebarService {
  /** Keep HttpClient ready for when the real endpoint is available */
  private readonly http = inject(HttpClient);
  private readonly authService = inject(AuthService);

  /**
   * Fetches the sidebar navigation configuration for the current user.
   *
   * TODO: Replace mock data with real HTTP call when backend is ready.
   * Endpoint: GET /api/sidebar/config
   *
   * @returns Observable of the user's sidebar configuration
   */
  getNavigation(): Observable<SidebarConfig> {
    // ------------------------------------------------------------------
    // MOCK IMPLEMENTATION — Replace with HTTP call when endpoint is ready
    // ------------------------------------------------------------------
    const user = this.authService.getCurrentUser();
    const role = user?.role ?? 'MEMBER';

    return of(getSidebarConfigByRole(role));

    // ------------------------------------------------------------------
    // REAL IMPLEMENTATION (uncomment when backend is ready):
    // return this.http.get<SidebarConfig>(`${environment.apiUrl}/sidebar/config`);
    // ------------------------------------------------------------------
  }
}
