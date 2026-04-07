import { Injectable, computed, inject } from '@angular/core';

import { UserRole } from '@core/models/auth.models';
import { AuthService } from '@core/services/auth.service';
import { RoleCapabilities, RoleDefinition, RoleName, SummaryPageConfig } from './role.types';
import { ROLE_DICTIONARY } from './role.dictionary';

const BACKEND_ROLE_MAP: Record<string, RoleName> = {
  ADMIN: 'admin',
  OWNER: 'admin',
  HR: 'hr',
  HRM_EMPLOYEE: 'employee',
  MANAGEMENT: 'manager',
  MANAGER: 'manager',
  MEMBER: 'employee',
  EMPLOYEE: 'employee',
  USER: 'employee',
};

@Injectable({ providedIn: 'root' })
export class RoleService {
  private readonly authService = inject(AuthService);

  // ── Current role ───────────────────────────────────────────

  readonly currentRoleName = computed<RoleName>(() => {
    const role = this.readRoleName(this.authService.getCurrentUser()?.role);
    return BACKEND_ROLE_MAP[role.trim().toUpperCase()] ?? 'employee';
  });

  readonly currentRole = computed<RoleDefinition>(() =>
    ROLE_DICTIONARY[this.currentRoleName()],
  );

  readonly capabilities = computed<RoleCapabilities>(() =>
    this.currentRole().capabilities,
  );

  readonly summaryPage = computed<SummaryPageConfig>(() =>
    this.currentRole().summaryPage,
  );

  // ── Convenience checkers ───────────────────────────────────

  /** Returns true if the current user has the given capability. */
  can(capability: keyof RoleCapabilities): boolean {
    return this.capabilities()[capability];
  }

  /** Returns true if the current user's level is at least `minLevel`. */
  isAtLeast(minLevel: RoleDefinition['level']): boolean {
    return this.currentRole().level >= minLevel;
  }

  /** Returns true if the current role matches any of the given names. */
  isOneOf(...roles: RoleName[]): boolean {
    return roles.includes(this.currentRoleName());
  }

  /** Looks up any role definition by name — useful for admin UIs. */
  getRole(name: RoleName): RoleDefinition {
    return ROLE_DICTIONARY[name];
  }

  /** All role definitions as an array, ordered by level ascending. */
  getAllRoles(): RoleDefinition[] {
    return Object.values(ROLE_DICTIONARY).sort((a, b) => a.level - b.level);
  }

  private readRoleName(role: string | UserRole | undefined): string {
    if (!role) return '';
    return typeof role === 'string' ? role : role.name ?? '';
  }
}
