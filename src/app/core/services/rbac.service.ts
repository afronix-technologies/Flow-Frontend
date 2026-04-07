import { computed, inject, Injectable } from '@angular/core';

import { User, UserRole } from '@core/models/auth.models';
import { AuthService } from '@core/services/auth.service';
import { ROLE_DICTIONARY } from '@core/rbac/role.dictionary';
import {
  RoleCapabilities,
  RoleDefinition,
  RoleName,
  SummaryPageConfig,
} from '@core/rbac/role.types';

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
export class RbacService {
  private readonly authService = inject(AuthService);

  readonly currentRole = computed<RoleName>(() => this.resolveRoleName(this.authService.getCurrentUser()));
  readonly currentDefinition = computed<RoleDefinition>(() => ROLE_DICTIONARY[this.currentRole()]);

  getCurrentUserRole(): RoleName {
    return this.currentRole();
  }

  getCurrentDefinition(): RoleDefinition {
    return this.currentDefinition();
  }

  getSummaryPageConfig(): SummaryPageConfig {
    return this.currentDefinition().summaryPage;
  }

  hasRole(...roles: RoleName[]): boolean {
    return roles.includes(this.currentRole());
  }

  hasAnyBackendRole(...roles: string[]): boolean {
    const current = this.currentRole();
    return roles.some((role) => this.resolveBackendRole(role) === current);
  }

  hasCapability(capability: keyof RoleCapabilities): boolean {
    return this.currentDefinition().capabilities[capability];
  }

  hasAllCapabilities(...capabilities: Array<keyof RoleCapabilities>): boolean {
    return capabilities.every((capability) => this.hasCapability(capability));
  }

  hasAnyCapability(...capabilities: Array<keyof RoleCapabilities>): boolean {
    return capabilities.some((capability) => this.hasCapability(capability));
  }

  canActOn(targetRole: RoleName): boolean {
    return this.currentDefinition().level >= ROLE_DICTIONARY[targetRole].level;
  }

  private resolveRoleName(user: User | null): RoleName {
    return this.resolveBackendRole(this.readRoleName(user?.role));
  }

  private resolveBackendRole(role: string): RoleName {
    return BACKEND_ROLE_MAP[role.trim().toUpperCase()] ?? 'employee';
  }

  private readRoleName(role: string | UserRole | undefined): string {
    if (!role) return '';
    return typeof role === 'string' ? role : role.name ?? '';
  }
}
