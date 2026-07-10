import { Component, ChangeDetectionStrategy, inject, signal, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  ReactiveFormsModule,
  FormBuilder,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiInput } from '@shared/ui/ui-input/ui-input';
import { UiAuthHeader } from '@shared/ui/ui-auth-header/ui-auth-header';
import { UiSocialButton } from '@shared/ui/ui-social-button/ui-social-button';
import { ToastService } from '@shared/ui/ui-toast/toast';
import { LucideAngularModule } from 'lucide-angular';
import { Title, Meta } from '@angular/platform-browser';
import { AuthService } from '@core/services/auth.service';
import { ErrorHandlerService } from '@core/services/error-handler.service';
import { RegisterDto } from '@core/models/auth.models';
import { passwordMatchValidator } from '@shared/validators/password.validator';

type Step = 1 | 2 | 3;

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

  const allMet = Object.values(requirements).every(Boolean);
  return allMet ? null : { requirements };
}

@Component({
  selector: 'app-create-account-page',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UiButton,
    UiInput,
    UiAuthHeader,
    UiSocialButton,
    LucideAngularModule,
  ],
  templateUrl: './create-account-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CreateAccountPage {
  // Reactive form with all steps
  private fb = inject(FormBuilder);
  form = this.fb.nonNullable.group(
    {
      // Step 1: Account Information
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      companyName: ['', [Validators.required]],

      // Step 2: Password
      password: ['', [Validators.required, passwordRequirementsValidator]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: passwordMatchValidator },
  );

  // UI state as signals
  currentStep = signal<Step>(1);
  loading = signal(false);
  showPassword = signal(false);
  showConfirmPassword = signal(false);

  // Constants
  totalSteps = 3;
  steps: Step[] = [1, 2, 3];

  // Reactive mirrors of the form's value/status so computed() signals below
  // actually recompute as the user types (reading a FormControl directly is
  // not tracked by Angular's signal graph and would otherwise cache forever).
  private readonly formValue = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });
  private readonly formStatus = toSignal(this.form.statusChanges, { initialValue: this.form.status });

  // Password requirements computed from form value
  passwordRequirements = computed(() => {
    const password = this.formValue().password || '';
    return {
      minLength: password.length >= 8,
      hasUppercase: /[A-Z]/.test(password),
      hasLowercase: /[a-z]/.test(password),
      hasNumber: /\d/.test(password),
      hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    };
  });

  // Password strength computed from requirements
  passwordStrength = computed(() => {
    const reqs = this.passwordRequirements();
    const requirementsMet = Object.values(reqs).filter(Boolean).length;

    if (requirementsMet <= 2) return 'weak';
    if (requirementsMet <= 4) return 'medium';
    return 'strong';
  });

  // Step validation computed
  isStep1Valid = computed(() => {
    this.formStatus();
    const firstName = this.form.get('firstName');
    const lastName = this.form.get('lastName');
    const email = this.form.get('email');
    const companyName = this.form.get('companyName');

    return !!(firstName?.valid && lastName?.valid && email?.valid && companyName?.valid);
  });

  isStep2Valid = computed(() => {
    this.formStatus();
    const password = this.form.get('password');
    const confirmPassword = this.form.get('confirmPassword');

    return !!(password?.valid && confirmPassword?.valid && !this.form.hasError('passwordMismatch'));
  });

  // Computed step titles
  stepTitle = computed(() => {
    switch (this.currentStep()) {
      case 1:
        return 'Account Information';
      case 2:
        return 'Secure Your Account';
      case 3:
        return 'Review & Confirm';
      default:
        return 'Create Account';
    }
  });

  stepSubtitle = computed(() => {
    switch (this.currentStep()) {
      case 1:
        return "Let's start with your basic information";
      case 2:
        return 'Create a strong password to protect your account';
      case 3:
        return 'Almost there! Review your details';
      default:
        return '';
    }
  });

  private router = inject(Router);
  private toastService = inject(ToastService);
  private titleService = inject(Title);
  private metaService = inject(Meta);
  private authService = inject(AuthService);
  private errorHandler = inject(ErrorHandlerService);

  constructor() {
    this.titleService.setTitle('Create your Flow account - Flow');
    this.metaService.updateTag({
      name: 'description',
      content:
        'Sign up for Flow to start tracking time, managing teams, and boosting productivity.',
    });
  }

  // Step navigation
  nextStep() {
    const step = this.currentStep();

    // Validate current step
    if (step === 1 && !this.isStep1Valid()) {
      this.markStep1Touched();
      this.showStepErrors();
      return;
    }

    if (step === 2 && !this.isStep2Valid()) {
      this.markStep2Touched();
      this.showStepErrors();
      return;
    }

    if (step < this.totalSteps) {
      this.currentStep.set((step + 1) as Step);
    } else {
      this.onSubmit();
    }
  }

  previousStep() {
    const step = this.currentStep();
    if (step > 1) {
      this.currentStep.set((step - 1) as Step);
    }
  }

  goToStep(targetStep: Step) {
    // Only allow going to previous steps or current step
    if (targetStep <= this.currentStep()) {
      this.currentStep.set(targetStep);
    }
  }

  goBack() {
    if (this.currentStep() === 1) {
      this.router.navigate(['/auth/welcome']);
    } else {
      this.previousStep();
    }
  }

  // Mark form controls as touched for validation display
  private markStep1Touched() {
    this.form.get('firstName')?.markAsTouched();
    this.form.get('lastName')?.markAsTouched();
    this.form.get('email')?.markAsTouched();
    this.form.get('companyName')?.markAsTouched();
  }

  private markStep2Touched() {
    this.form.get('password')?.markAsTouched();
    this.form.get('confirmPassword')?.markAsTouched();
  }

  private showStepErrors() {
    const step = this.currentStep();

    if (step === 1) {
      const firstName = this.form.get('firstName');
      const lastName = this.form.get('lastName');
      const email = this.form.get('email');
      const companyName = this.form.get('companyName');

      if (firstName?.hasError('required')) {
        this.toastService.error('Please enter your first name');
      } else if (lastName?.hasError('required')) {
        this.toastService.error('Please enter your last name');
      } else if (email?.hasError('required')) {
        this.toastService.error('Please enter your email address');
      } else if (email?.hasError('email')) {
        this.toastService.error('Please enter a valid email address');
      } else if (companyName?.hasError('required')) {
        this.toastService.error('Please enter your company name');
      }
    } else if (step === 2) {
      const password = this.form.get('password');
      const confirmPassword = this.form.get('confirmPassword');

      if (password?.hasError('required')) {
        this.toastService.error('Please enter a password');
      } else if (password?.hasError('requirements')) {
        this.toastService.error('Password must meet all requirements');
      } else if (confirmPassword?.hasError('required')) {
        this.toastService.error('Please confirm your password');
      } else if (this.form.hasError('passwordMismatch')) {
        this.toastService.error('Passwords do not match');
      }
    }
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.showStepErrors();
      return;
    }

    this.loading.set(true);
    const formValue = this.form.getRawValue();

    const slug = formValue.companyName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    const registerDto: RegisterDto = {
      firstName: formValue.firstName,
      lastName: formValue.lastName,
      email: formValue.email,
      organizationName: formValue.companyName,
      slug: slug,
      password: formValue.password,
    };

    this.authService.register(registerDto).subscribe({
      next: () => {
        this.loading.set(false);
        this.toastService.success('Registration successful!');
        this.router.navigate(['/auth/verify-email'], {
          queryParams: { email: formValue.email },
        });
      },
      error: (error) => {
        this.loading.set(false);
        this.errorHandler.handleHttpError(error, 'Registration failed. Please try again.');
      },
    });
  }

  get currentYear(): number {
    return new Date().getFullYear();
  }

  // Social login methods
  loginWithGoogle() {
    this.authService.googleLogin().subscribe({
      next: (response) => {
        window.location.href = response.url;
      },
      error: (error) => {
        this.errorHandler.handleHttpError(error, 'Failed to initiate Google login');
      },
    });
  }

  loginWithMicrosoft() {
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
