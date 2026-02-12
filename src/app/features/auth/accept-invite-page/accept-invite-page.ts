import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
  OnInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import {
  ReactiveFormsModule,
  FormBuilder,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { UiInput } from '@shared/ui/ui-input/ui-input';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiAuthHeader } from '@shared/ui/ui-auth-header/ui-auth-header';
import { ToastService } from '@shared/ui/ui-toast/toast';
import { LucideAngularModule } from 'lucide-angular';
import { Title, Meta } from '@angular/platform-browser';

// Custom validator for password requirements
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

// Custom validator for password match
function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password');
  const confirmPassword = control.get('confirmPassword');

  if (!password || !confirmPassword) return null;

  return password.value === confirmPassword.value ? null : { passwordMismatch: true };
}

@Component({
  selector: 'app-accept-invite-page',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UiInput,
    UiButton,
    UiAuthHeader,
    LucideAngularModule,
  ],
  templateUrl: './accept-invite-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AcceptInvitePage implements OnInit {
  // Reactive form
  private fb = inject(FormBuilder);
  form = this.fb.nonNullable.group(
    {
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      password: ['', [Validators.required, passwordRequirementsValidator]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: passwordMatchValidator },
  );

  // UI state as signals
  loading = signal(false);
  token = signal('');
  email = signal('');

  // Password requirements computed from form value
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

  // Password strength computed from requirements
  passwordStrength = computed(() => {
    const reqs = this.passwordRequirements();
    const requirementsMet = Object.values(reqs).filter(Boolean).length;

    if (requirementsMet <= 2) return 'weak';
    if (requirementsMet <= 4) return 'medium';
    return 'strong';
  });

  // Computed error messages
  passwordError = computed(() => {
    const control = this.form.get('password');
    if (!control?.touched) return '';
    if (control.hasError('required')) return 'Password is required';
    if (control.hasError('requirements')) return 'Password must meet all requirements';
    return '';
  });

  confirmPasswordError = computed(() => {
    const control = this.form.get('confirmPassword');
    if (!control?.touched) return '';
    if (control.hasError('required')) return 'Please confirm your password';
    if (this.form.hasError('passwordMismatch')) return 'Passwords do not match';
    return '';
  });

  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toastService = inject(ToastService);
  private titleService = inject(Title);
  private metaService = inject(Meta);

  constructor() {
    this.titleService.setTitle('Join Team - Flow');
    this.metaService.updateTag({
      name: 'description',
      content: 'Accept your invitation to join a Flow team.',
    });
  }

  ngOnInit() {
    // Get token and email from query params
    this.route.queryParams.subscribe((params) => {
      this.token.set(params['token'] || '');
      this.email.set(params['email'] || '');
    });
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const formValue = this.form.getRawValue();

    // Simulate Backend Call
    // TODO: Use AuthService to accept invite
    /*
    const payload = {
      token: this.token(),
      firstName: formValue.firstName,
      lastName: formValue.lastName,
    };
    */

    setTimeout(() => {
      this.loading.set(false);
      this.toastService.success('Invitation accepted! Welcome to the team.');
      // Redirect to onboarding (skipping organization setup since they are joining one)
      this.router.navigate(['/onboarding/personal-info']);
    }, 1500);
  }

  get currentYear(): number {
    return new Date().getFullYear();
  }
}
