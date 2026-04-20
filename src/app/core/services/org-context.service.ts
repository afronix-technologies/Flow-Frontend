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
    if (currentUser?.organizationId) {
      this.orgId.set(currentUser.organizationId);
    }
  }

  getOrgId(): string {
    return this.orgId();
  }
}
