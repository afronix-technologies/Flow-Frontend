import { Injectable, inject, signal } from '@angular/core';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root',
})
export class OrgContextService {
  private readonly authService = inject(AuthService);

  readonly orgId = signal<string>('org-123');

  constructor() {
    this.initializeOrgId();
  }

  private initializeOrgId(): void {
    const currentUser = this.authService.getCurrentUser();
    const currentOrganization = this.authService.getCurrentOrganization();

    if (currentUser?.currentOrganizationId) {
      this.orgId.set(currentUser.currentOrganizationId);
      return;
    }

    if (currentOrganization?.id) {
      this.orgId.set(currentOrganization.id);
    }
  }

  getOrgId(): string {
    return this.orgId();
  }
}
