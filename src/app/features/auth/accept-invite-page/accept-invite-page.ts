import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UiInput } from '@shared/ui/ui-input/ui-input';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiAuthHeader } from '@shared/ui/ui-auth-header/ui-auth-header';
import { ToastService } from '@shared/ui/ui-toast/toast';
import { LucideAngularModule } from 'lucide-angular';
import { Title, Meta } from '@angular/platform-browser';

@Component({
  selector: 'app-accept-invite-page',
  standalone: true,
  imports: [CommonModule, FormsModule, UiInput, UiButton, UiAuthHeader, LucideAngularModule],
  templateUrl: './accept-invite-page.html',
})
export class AcceptInvitePage {
  firstName = '';
  lastName = '';
  password = '';
  confirmPassword = '';

  // Validation errors
  passwordError = '';
  confirmPasswordError = '';

  loading = false;
  token = '';
  email = '';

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
    private route: ActivatedRoute,
    private toastService: ToastService,
    private titleService: Title,
    private metaService: Meta,
  ) {
    this.titleService.setTitle('Join Team - Flow');
    this.metaService.updateTag({
      name: 'description',
      content: 'Accept your invitation to join a Flow team.',
    });

    this.route.queryParams.subscribe((params) => {
      this.token = params['token'] || '';
      this.email = params['email'] || '';
    });
  }

  // Validation methods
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

  isFormValid(): boolean {
    return (
      !!this.firstName &&
      !!this.lastName &&
      !!this.password &&
      !!this.confirmPassword &&
      !this.passwordError &&
      !this.confirmPasswordError &&
      Object.values(this.passwordRequirements).every(Boolean)
    );
  }

  onSubmit() {
    this.validatePassword();
    this.validateConfirmPassword();

    if (this.isFormValid()) {
      this.loading = true;

      // Simulate Backend Call
      console.log('Accepting invite:', {
        token: this.token,
        firstName: this.firstName,
        lastName: this.lastName,
        // password would be sent hashed or via secure channel in real app
      });

      setTimeout(() => {
        this.loading = false;
        this.toastService.success('Invitation accepted! Welcome to the team.');
        // Redirect to onboarding (skipping organization setup since they are joining one)
        this.router.navigate(['/onboarding/personal-info']);
      }, 1500); // 1.5s delay to simulate network
    } else {
      if (!this.firstName) this.toastService.error('Please enter your first name');
      else if (!this.lastName) this.toastService.error('Please enter your last name');
      else if (this.passwordError) this.toastService.error(this.passwordError);
      else if (this.confirmPasswordError) this.toastService.error(this.confirmPasswordError);
    }
  }

  get currentYear(): number {
    return new Date().getFullYear();
  }
}
