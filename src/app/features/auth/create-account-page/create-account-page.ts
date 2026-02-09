import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiInput } from '@shared/ui/ui-input/ui-input';
import { UiAuthHeader } from '@shared/ui/ui-auth-header/ui-auth-header';
import { UiSocialButton } from '@shared/ui/ui-social-button/ui-social-button';
import { ToastService } from '@shared/ui/ui-toast/toast';
import { LucideAngularModule } from 'lucide-angular';
import { Title, Meta } from '@angular/platform-browser';
import { AuthService } from '@core/services/auth.service';
import { RegisterDto } from '@core/models/auth.models';

type Step = 1 | 2 | 3;

interface StepData {
  step: number;
  data: any;
  isValid: boolean;
}

@Component({
  selector: 'app-create-account-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    UiButton,
    UiInput,
    UiAuthHeader,
    UiSocialButton,
    LucideAngularModule,
  ],
  templateUrl: './create-account-page.html',
})
export class CreateAccountPage {
  // Step management
  currentStep: Step = 1;
  totalSteps = 3;
  steps: Step[] = [1, 2, 3];

  // Form data
  firstName = '';
  lastName = '';
  email = '';
  companyName = '';
  password = '';
  confirmPassword = '';

  // Validation errors
  firstNameError = '';
  lastNameError = '';
  emailError = '';
  passwordError = '';
  confirmPasswordError = '';

  // UI state
  showPassword = false;
  showConfirmPassword = false;
  loading = false;

  // Password validation
  passwordStrength: 'weak' | 'medium' | 'strong' = 'weak';
  passwordRequirements = {
    minLength: false,
    hasUppercase: false,
    hasLowercase: false,
    hasNumber: false,
    hasSpecial: false,
  };

  constructor(
    private router: Router,
    private toastService: ToastService,
    private titleService: Title,
    private metaService: Meta,
    private authService: AuthService,
  ) {
    this.titleService.setTitle('Create your Flow account - Flow');
    this.metaService.updateTag({
      name: 'description',
      content:
        'Sign up for Flow to start tracking time, managing teams, and boosting productivity.',
    });
  }

  // Step navigation
  handleStepClick(step: Step): StepData {
    const stepData = this.getStepData(step);
    console.log(`Step ${step} clicked:`, stepData);
    return stepData;
  }

  getStepData(step: Step): StepData {
    switch (step) {
      case 1:
        return {
          step: 1,
          data: {
            firstName: this.firstName,
            lastName: this.lastName,
            email: this.email,
            companyName: this.companyName,
          },
          isValid: this.isStep1Valid(),
        };
      case 2:
        return {
          step: 2,
          data: {
            password: this.password,
            confirmPassword: this.confirmPassword,
            passwordStrength: this.passwordStrength,
            passwordRequirements: { ...this.passwordRequirements },
          },
          isValid: this.isStep2Valid(),
        };
      case 3:
        return {
          step: 3,
          data: {
            firstName: this.firstName,
            lastName: this.lastName,
            email: this.email,
            companyName: this.companyName,
            passwordSet: !!this.password,
          },
          isValid: this.isFormValid(),
        };
      default:
        return { step: 1, data: {}, isValid: false };
    }
  }

  nextStep() {
    const currentStepData = this.handleStepClick(this.currentStep);

    if (!currentStepData.isValid) {
      this.showStepErrors();
      return;
    }

    if (this.currentStep < this.totalSteps) {
      this.currentStep = (this.currentStep + 1) as Step;
    } else {
      this.onSubmit();
    }
  }

  previousStep() {
    if (this.currentStep > 1) {
      this.currentStep = (this.currentStep - 1) as Step;
    }
  }

  goToStep(step: Step) {
    // Only allow going to previous steps or current step
    if (step <= this.currentStep) {
      const stepData = this.handleStepClick(step);
      this.currentStep = step;
    }
  }

  // Validation methods
  validateEmail() {
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
    if (this.email && !emailPattern.test(this.email)) {
      this.emailError = 'Please enter a valid email address';
    } else {
      this.emailError = '';
    }
  }

  validatePassword() {
    if (!this.password) {
      this.passwordError = '';
      this.passwordStrength = 'weak';
      return;
    }

    // Check requirements
    this.passwordRequirements.minLength = this.password.length >= 8;
    this.passwordRequirements.hasUppercase = /[A-Z]/.test(this.password);
    this.passwordRequirements.hasLowercase = /[a-z]/.test(this.password);
    this.passwordRequirements.hasNumber = /\d/.test(this.password);
    this.passwordRequirements.hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(this.password);

    // Calculate strength
    const requirementsMet = Object.values(this.passwordRequirements).filter(Boolean).length;
    if (requirementsMet <= 2) {
      this.passwordStrength = 'weak';
    } else if (requirementsMet <= 4) {
      this.passwordStrength = 'medium';
    } else {
      this.passwordStrength = 'strong';
    }

    // Set error if requirements not met
    const allRequirementsMet = Object.values(this.passwordRequirements).every(Boolean);
    if (!allRequirementsMet) {
      this.passwordError = 'Password must meet all requirements';
    } else {
      this.passwordError = '';
    }

    // Also validate confirm password if it has a value
    if (this.confirmPassword) {
      this.validateConfirmPassword();
    }
  }

  validateConfirmPassword() {
    if (!this.confirmPassword) {
      this.confirmPasswordError = '';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.confirmPasswordError = 'Passwords do not match';
    } else {
      this.confirmPasswordError = '';
    }
  }

  isStep1Valid(): boolean {
    return (
      !!this.firstName && !!this.lastName && !!this.email && !!this.companyName && !this.emailError
    );
  }

  isStep2Valid(): boolean {
    return (
      !!this.password &&
      !!this.confirmPassword &&
      !this.passwordError &&
      !this.confirmPasswordError &&
      Object.values(this.passwordRequirements).every(Boolean)
    );
  }

  isFormValid(): boolean {
    return this.isStep1Valid() && this.isStep2Valid();
  }

  showStepErrors() {
    if (this.currentStep === 1) {
      if (!this.firstName) {
        this.toastService.error('Please enter your first name');
      } else if (!this.lastName) {
        this.toastService.error('Please enter your last name');
      } else if (!this.email) {
        this.toastService.error('Please enter your email address');
      } else if (this.emailError) {
        this.toastService.error(this.emailError);
      } else if (!this.companyName) {
        this.toastService.error('Please enter your company name');
      }
    } else if (this.currentStep === 2) {
      if (!this.password) {
        this.toastService.error('Please enter a password');
      } else if (this.passwordError) {
        this.toastService.error(this.passwordError);
      } else if (!this.confirmPassword) {
        this.toastService.error('Please confirm your password');
      } else if (this.confirmPasswordError) {
        this.toastService.error(this.confirmPasswordError);
      }
    }
  }

  goBack() {
    if (this.currentStep === 1) {
      this.router.navigate(['/auth/welcome']);
    } else {
      this.previousStep();
    }
  }

  onSubmit() {
    this.validateEmail();
    this.validatePassword();
    this.validateConfirmPassword();

    if (this.isFormValid()) {
      this.loading = true;
      const slug = this.companyName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');

      const registerDto: RegisterDto = {
        firstName: this.firstName,
        lastName: this.lastName,
        email: this.email,
        organizationName: this.companyName,
        slug: slug,
        password: this.password,
      };

      this.authService.register(registerDto).subscribe({
        next: () => {
          this.loading = false;
          this.toastService.success('Registration successful!');
          this.router.navigate(['/auth/verify-email'], {
            queryParams: { email: this.email },
          });
        },
        error: (error) => {
          this.loading = false;
          console.error('Registration error:', error);
          const message = error.error?.message;
          if (Array.isArray(message)) {
            // Join array messages or show the first one
            this.toastService.error(message.join('\n'));
          } else {
            this.toastService.error(message || 'Registration failed. Please try again.');
          }
        },
      });
    } else {
      this.showStepErrors();
    }
  }

  get currentYear(): number {
    return new Date().getFullYear();
  }

  get stepTitle(): string {
    switch (this.currentStep) {
      case 1:
        return 'Account Information';
      case 2:
        return 'Secure Your Account';
      case 3:
        return 'Review & Confirm';
      default:
        return 'Create Account';
    }
  }

  get stepSubtitle(): string {
    switch (this.currentStep) {
      case 1:
        return "Let's start with your basic information";
      case 2:
        return 'Create a strong password to protect your account';
      case 3:
        return 'Almost there! Review your details';
      default:
        return '';
    }
  }

  // Social login methods
  loginWithGoogle() {
    console.log('Login with Google clicked');
    // TODO: Implement Google OAuth flow
    this.toastService.info('Google login will be implemented soon');
  }

  loginWithMicrosoft() {
    console.log('Login with Microsoft clicked');
    // TODO: Implement Microsoft OAuth flow
    this.toastService.info('Microsoft login will be implemented soon');
  }
}
