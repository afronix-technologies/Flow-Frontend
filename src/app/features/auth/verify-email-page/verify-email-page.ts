import {
  Component,
  OnDestroy,
  OnInit,
  ChangeDetectionStrategy,
  inject,
  signal,
  effect,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { UiButton } from '../../../shared/ui/ui-button/ui-button';
import { UiAuthHeader } from '../../../shared/ui/ui-auth-header/ui-auth-header';
import { ToastService } from '../../../shared/ui/ui-toast/toast';
import { LucideAngularModule } from 'lucide-angular';
import { Title, Meta } from '@angular/platform-browser';
import { InputOtpModule } from 'primeng/inputotp';
import { AuthService } from '../../../core/services/auth.service';
import { ErrorHandlerService } from '@core/services/error-handler.service';

@Component({
  selector: 'app-verify-email-page',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    UiButton,
    UiAuthHeader,
    LucideAngularModule,
    InputOtpModule,
  ],
  templateUrl: './verify-email-page.html',
  styles: [
    `
      :host ::ng-deep .otp-container {
        display: flex;
        gap: 0.5rem;
        justify-content: center;
      }
      :host ::ng-deep .otp-container .p-inputotp-input {
        width: 3rem;
        height: 3rem;
        text-align: center;
        font-size: 1.25rem;
        font-weight: 700;
        border-radius: 0.5rem;
        background-color: #f1f5f9;
        border: 2px solid #e2e8f0;
        outline: none;
        transition: all 0.2s;
      }
      :host ::ng-deep .otp-container .p-inputotp-input:focus {
        box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
        border-color: #3b82f6;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VerifyEmailPage implements OnDestroy, OnInit {
  // Reactive form
  private fb = inject(FormBuilder);
  form = this.fb.nonNullable.group({
    code: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(6)]],
  });

  // UI state as signals
  email = signal('');
  loading = signal(false);
  isVerified = signal(false);
  resendCooldown = signal(0);
  private cooldownInterval?: number;

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toastService = inject(ToastService);
  private titleService = inject(Title);
  private metaService = inject(Meta);
  private authService = inject(AuthService);
  private errorHandler = inject(ErrorHandlerService);

  constructor() {
    this.titleService.setTitle('Verify your email - Flow');
    this.metaService.updateTag({
      name: 'description',
      content: 'Verify your email address to complete your Flow account setup.',
    });

    // Auto-verify when code is complete
    effect(() => {
      const code = this.form.get('code')?.value;
      if (code && code.length === 6) {
        this.onVerify();
      }
    });
  }

  ngOnInit() {
    this.route.queryParams.subscribe((params) => {
      if (params['email']) {
        this.email.set(params['email']);
      }
    });
  }

  ngOnDestroy() {
    if (this.cooldownInterval) {
      clearInterval(this.cooldownInterval);
    }
  }

  goBack() {
    this.router.navigate(['/auth/create-account']);
  }

  onVerify() {
    if (this.form.invalid) {
      return;
    }

    this.loading.set(true);
    const { code } = this.form.getRawValue();

    this.authService.verifyEmail(this.email(), code).subscribe({
      next: (response) => {
        this.isVerified.set(true);
        this.authService.saveSession(response);
        this.toastService.success('Email verified successfully!');
        setTimeout(() => {
          this.router.navigate(['/onboarding/personal-info']);
        }, 500);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorHandler.handleHttpError(err, 'Invalid verification code. Please try again.');
        this.form.patchValue({ code: '' });
      },
    });
  }

  onResendCode() {
    if (this.resendCooldown() > 0) {
      return;
    }

    this.toastService.success('Verification code sent to ' + this.email());
    this.form.patchValue({ code: '' });

    // Start cooldown
    this.resendCooldown.set(60);
    this.cooldownInterval = window.setInterval(() => {
      const current = this.resendCooldown();
      this.resendCooldown.set(current - 1);
      if (this.resendCooldown() <= 0) {
        clearInterval(this.cooldownInterval);
      }
    }, 1000);
  }

  get currentYear(): number {
    return new Date().getFullYear();
  }
}
