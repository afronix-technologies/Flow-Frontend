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

  return Object.values(requirements).every(Boolean) ? null : { requirements };
}

type LinkState = 'checking' | 'invalid' | 'valid';

@Component({
  selector: 'app-join-team-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, UiButton, UiInput],
  templateUrl: './join-team-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JoinTeamPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toastService = inject(ToastService);
  private readonly titleService = inject(Title);
  private readonly metaService = inject(Meta);
  private readonly authService = inject(AuthService);
  private readonly errorHandler = inject(ErrorHandlerService);

  form = this.fb.nonNullable.group(
    {
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, passwordRequirementsValidator]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: passwordMatchValidator() },
  );

  token = signal('');
  linkState = signal<LinkState>('checking');
  organizationName = signal('');
  loading = signal(false);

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

  constructor() {
    this.titleService.setTitle('Join a team - Flow');
    this.metaService.updateTag({
      name: 'description',
      content: 'Join your organization on Flow using a team join link.',
    });
  }

  ngOnInit(): void {
    const token = this.route.snapshot.queryParamMap.get('token') ?? '';
    this.token.set(token);

    if (!token) {
      this.linkState.set('invalid');
      return;
    }

    this.authService.validateJoinLink(token).subscribe({
      next: (info) => {
        if (!info.isValid) {
          this.linkState.set('invalid');
          return;
        }
        this.organizationName.set(info.organizationName);
        this.linkState.set('valid');
      },
      error: () => this.linkState.set('invalid'),
    });
  }

  goBack() {
    this.router.navigate(['/auth/welcome']);
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const { firstName, lastName, email, password } = this.form.getRawValue();

    this.authService.joinViaLink(this.token(), { firstName, lastName, email, password }).subscribe({
      next: (response) => {
        this.loading.set(false);
        this.authService.saveSession(response);
        this.toastService.success(`Welcome to ${this.organizationName()}!`);
        this.router.navigate(['/dashboard']);
      },
      error: (error) => {
        this.loading.set(false);
        this.errorHandler.handleHttpError(error, 'Unable to join this team right now.');
      },
    });
  }

  get currentYear(): number {
    return new Date().getFullYear();
  }
}
