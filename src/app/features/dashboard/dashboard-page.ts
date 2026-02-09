import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '@core/services/auth.service';
import { UiButton } from '@shared/ui/ui-button/ui-button';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule, UiButton],
  template: `
    <div class="p-8">
      <h1 class="text-2xl font-bold mb-4">Dashboard</h1>
      <p class="mb-4">Welcome back, {{ (user$ | async)?.firstName }}!</p>
      <ui-button (click)="logout()">Logout</ui-button>
    </div>
  `,
})
export class DashboardPage {
  private authService = inject(AuthService);
  user$ = this.authService.getProfile();

  logout() {
    this.authService.logout().subscribe(() => {
      window.location.reload();
    });
  }
}
