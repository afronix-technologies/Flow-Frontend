import { Component, ChangeDetectionStrategy, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import {
  ReactiveFormsModule,
  FormBuilder,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { UiInput } from '@shared/ui/ui-input/ui-input';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { AuthService } from '@core/services/auth.service';
import { ErrorHandlerService } from '@core/services/error-handler.service';
import { passwordMatchValidator } from '@shared/validators/password.validator';

function passwordRequirementsValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (!value) return null;

  const requirements = {
    minLength: value.length >= 8,
    hasUppercase: /[A-Z]/.test(value),
    hasLowercase: /[a-z]/.test(value),
    hasNumber: /\d/.test(value),
    hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(value),
  };

  return Object.values(requirements).every(Boolean) ? null : { requirements };
}

@Component({
  selector: 'app-reset-password-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, UiInput, UiButton],
  templateUrl: './reset-password-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResetPasswordPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly authService = inject(AuthService);
  private readonly errorHandler = inject(ErrorHandlerService);

  form = this.fb.nonNullable.group(
    {
      password: ['', [Validators.required, passwordRequirementsValidator]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: passwordMatchValidator() },
  );

  loading = signal(false);
  succeeded = signal(false);
  token = signal('');

  passwordRequirements = computed(() => {
    const password = this.form.get('password')?.value || '';
    return {
      minLength: password.length >= 8,
      hasUppercase: /[A-Z]/.test(password),
      hasLowercase: /[a-z]/.test(password),
      hasNumber: /\d/.test(password),
      hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    };
  });

  passwordStrength = computed(() => {
    const met = Object.values(this.passwordRequirements()).filter(Boolean).length;
    if (met <= 2) return 'weak';
    if (met <= 4) return 'medium';
    return 'strong';
  });

  passwordError = computed(() => {
    const control = this.form.get('password');
    if (!control?.touched) return '';
    if (control.hasError('required')) return 'Password is required.';
    if (control.hasError('requirements')) return 'Password must meet all requirements.';
    return '';
  });

  confirmPasswordError = computed(() => {
    const control = this.form.get('confirmPassword');
    if (!control?.touched) return '';
    if (control.hasError('required')) return 'Please confirm your password.';
    if (this.form.hasError('passwordMismatch')) return 'Passwords do not match.';
    return '';
  });

  ngOnInit(): void {
    this.token.set(this.route.snapshot.queryParamMap.get('token') ?? '');
  }

  onSubmit(): void {
    if (!this.token()) {
      this.errorHandler.handleHttpError(
        { status: 400 } as any,
        'This reset link is invalid or has expired. Please request a new one.',
      );
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const { password } = this.form.getRawValue();

    this.authService.resetPassword({ token: this.token(), newPassword: password }).subscribe({
      next: () => {
        this.loading.set(false);
        this.succeeded.set(true);
      },
      error: (error) => {
        this.loading.set(false);
        this.errorHandler.handleHttpError(
          error,
          'This reset link is invalid or has expired. Please request a new one.',
        );
      },
    });
  }

  goToLogin(): void {
    this.router.navigate(['/auth/login']);
  }
}
