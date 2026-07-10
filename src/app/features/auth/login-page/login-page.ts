import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { UiInput } from '@shared/ui/ui-input/ui-input';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiDivider } from '@shared/ui/ui-divider/ui-divider';
import { UiSocialButton } from '@shared/ui/ui-social-button/ui-social-button';
import { TranslateModule } from '@ngx-translate/core';
import { LucideAngularModule } from 'lucide-angular';
import { Title, Meta } from '@angular/platform-browser';
import { AuthService } from '@core/services/auth.service';
import { ErrorHandlerService } from '@core/services/error-handler.service';
import { ToastService } from '@shared/ui/ui-toast/toast';
import { LoginDto } from '@core/models/auth.models';
import { DomainService } from '@core/services/domain.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UiButton,
    UiInput,
    UiDivider,
    UiSocialButton,
    LucideAngularModule,
    TranslateModule,
    RouterLink,
  ],
  templateUrl: './login-page.html',
  styleUrls: ['./login-page.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  readonly brandHighlights = [
    'Time tracking with start/stop and manual entry',
    'Project and task management for growing teams',
    'Attendance, shifts, and workforce coordination',
  ];

  // Reactive form
  private fb = inject(FormBuilder);
  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  // UI state as signals
  loading = signal(false);

  private router = inject(Router);
  private toastService = inject(ToastService);
  private titleService = inject(Title);
  private metaService = inject(Meta);
  private authService = inject(AuthService);
  private errorHandler = inject(ErrorHandlerService);
  private domainService = inject(DomainService);

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const loginDto: LoginDto = this.form.getRawValue();

    this.authService.login(loginDto).subscribe({
      next: (response) => {
        this.loading.set(false);
        // Store session metadata
        this.authService.saveSession(response);

        this.toastService.success('Login successful!');

        // Redirect to org subdomain only in production (cookie domain sharing
        // doesn't work on localhost). In dev, just navigate within the same origin.
        if (
          environment.production &&
          response.organization?.slug &&
          !this.domainService.isSubdomain()
        ) {
          const orgUrl = this.domainService.buildOrganizationUrl(response.organization.slug);
          window.location.href = `${orgUrl}/dashboard`;
        } else {
          this.router.navigate(['/dashboard']);
        }
      },
      error: (error) => {
        this.loading.set(false);

        // Handle email verification redirect
        if (
          error.status === 403 &&
          (error.error?.message ===
            'Email not verified. A new verification code has been sent to your email.' ||
            error.error?.message?.includes('Email not verified'))
        ) {
          this.toastService.error(
            'Email not verified. Please check your email for the verification code.',
          );
          const email = this.form.value.email || '';
          this.router.navigate(['/auth/verify-email'], { queryParams: { email } });
        } else {
          this.errorHandler.handleHttpError(error, 'Invalid credentials');
        }
      },
    });
  }

  onSocialLogin(provider: string) {
    if (provider === 'google') {
      this.authService.googleLogin().subscribe({
        next: (response) => {
          window.location.href = response.url;
        },
        error: (error) => {
          this.errorHandler.handleHttpError(error, 'Failed to initiate Google login');
        },
      });
    } else if (provider === 'microsoft') {
      this.authService.microsoftLogin().subscribe({
        next: (response) => {
          window.location.href = response.url;
        },
        error: (error) => {
          this.errorHandler.handleHttpError(error, 'Failed to initiate Microsoft login');
        },
      });
    }
  }
}
