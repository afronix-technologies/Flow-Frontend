import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
  OnInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import {
  ReactiveFormsModule,
  FormBuilder,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { UiInput } from '@shared/ui/ui-input/ui-input';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { ToastService } from '@shared/ui/ui-toast/toast';
import { Title, Meta } from '@angular/platform-browser';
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

  const allMet = Object.values(requirements).every(Boolean);
  return allMet ? null : { requirements };
}

@Component({
  selector: 'app-accept-invite-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, UiInput, UiButton],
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
    { validators: passwordMatchValidator() },
  );

  // UI state as signals
  loading = signal(false);
  token = signal('');
  email = signal('');
  tokenMissing = signal(false);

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
  private authService = inject(AuthService);
  private errorHandler = inject(ErrorHandlerService);

  constructor() {
    this.titleService.setTitle('Accept invitation - Flow');
    this.metaService.updateTag({
      name: 'description',
      content: 'Accept your invitation to join a Flow team.',
    });
  }

  ngOnInit() {
    this.route.queryParams.subscribe((params) => {
      this.token.set(params['token'] || '');
      this.email.set(params['email'] || '');
      this.tokenMissing.set(!params['token']);
    });
  }

  onSubmit() {
    if (!this.token()) {
      this.tokenMissing.set(true);
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const { firstName, lastName, password } = this.form.getRawValue();

    this.authService
      .acceptInvitation({ token: this.token(), firstName, lastName, password })
      .subscribe({
        next: (response) => {
          this.loading.set(false);
          this.authService.saveSession(response);
          this.toastService.success('Invitation accepted! Welcome to the team.');
          // They're joining an existing org, so skip company-setup onboarding.
          this.router.navigate(['/dashboard']);
        },
        error: (error) => {
          this.loading.set(false);
          this.errorHandler.handleHttpError(
            error,
            'This invitation link is invalid or has expired.',
          );
        },
      });
  }

  get currentYear(): number {
    return new Date().getFullYear();
  }
}
