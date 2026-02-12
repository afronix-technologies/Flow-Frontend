import { Component, OnInit, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { ToastService } from '@shared/ui/ui-toast/toast';
import { LucideAngularModule } from 'lucide-angular';
import { ErrorHandlerService } from '@core/services/error-handler.service';

@Component({
  selector: 'app-auth-callback-page',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-50">
      <div class="text-center space-y-4">
        <div class="animate-spin text-blue-600">
          <lucide-icon name="loader-2" class="w-12 h-12"></lucide-icon>
        </div>
        <h2 class="text-xl font-semibold text-slate-900">Completing sign in...</h2>
        <p class="text-slate-500">Please wait while we verify your credentials.</p>
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuthCallbackPage implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private errorHandler = inject(ErrorHandlerService);

  ngOnInit() {
    // Both Google and Microsoft redirect to the same callback URL.
    // The backend has already set the session cookie, so we just verify it.
    this.handleCallback();
  }

  private handleCallback() {
    // The backend redirects here after setting the session cookie.
    // We just need to verify the session by fetching the user profile.

    this.authService.getProfile().subscribe({
      next: (user) => {
        // We have a user, so the session is valid.
        this.toastService.success(`Welcome back, ${user.firstName}!`);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        // If we fail here, it means the cookie wasn't set or is invalid.
        // We could also try to parse the URL for error params from backend.

        if (
          err.status === 403 &&
          (err.error?.message ===
            'Email not verified. A new verification code has been sent to your email.' ||
            err.error?.message?.includes('Email not verified'))
        ) {
          this.toastService.error(
            'Email not verified. Please check your email for the verification code.',
          );
          this.router.navigate(['/auth/verify-email']);
        } else {
          this.errorHandler.handleHttpError(err, 'Failed to verify login. Please try again.');
          this.router.navigate(['/auth/login']);
        }
      },
    });
  }
}
