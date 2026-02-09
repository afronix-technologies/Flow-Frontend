import { Component, ViewChildren, QueryList, ElementRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UiButton } from '../../../shared/ui/ui-button/ui-button';
import { UiAuthHeader } from '../../../shared/ui/ui-auth-header/ui-auth-header';
import { ToastService } from '../../../shared/ui/ui-toast/toast';
import { LucideAngularModule } from 'lucide-angular';
import { Title, Meta } from '@angular/platform-browser';

@Component({
  selector: 'app-verify-email-page',
  standalone: true,
  imports: [CommonModule, FormsModule, UiButton, UiAuthHeader, LucideAngularModule],
  templateUrl: './verify-email-page.html',
})
export class VerifyEmailPage implements OnDestroy {
  @ViewChildren('codeInput') codeInputs!: QueryList<ElementRef<HTMLInputElement>>;

  email = 'user@example.com'; // This should come from the previous page or state management
  codeDigits: string[] = ['', '', '', '', '', ''];
  error = '';
  loading = false;
  isVerified = false;
  resendCooldown = 0;
  private cooldownInterval?: number;

  constructor(
    private router: Router,
    private toastService: ToastService,
    private titleService: Title,
    private metaService: Meta,
  ) {
    this.titleService.setTitle('Verify your email - Flow');
    this.metaService.updateTag({
      name: 'description',
      content: 'Verify your email address to complete your Flow account setup.',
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

  onDigitInput(event: Event, index: number) {
    const input = event.target as HTMLInputElement;
    const value = input.value;

    // Only allow numbers
    if (value && !/^\d$/.test(value)) {
      this.codeDigits[index] = '';
      return;
    }

    this.error = '';

    // Auto-focus next input
    if (value && index < 5) {
      const inputs = this.codeInputs.toArray();
      inputs[index + 1]?.nativeElement.focus();
    }

    // Auto-submit when all digits are filled
    if (this.isCodeComplete()) {
      setTimeout(() => this.onVerify(), 300);
    }
  }

  onKeyDown(event: KeyboardEvent, index: number) {
    // Handle backspace
    if (event.key === 'Backspace' && !this.codeDigits[index] && index > 0) {
      const inputs = this.codeInputs.toArray();
      inputs[index - 1]?.nativeElement.focus();
    }
  }

  onPaste(event: ClipboardEvent) {
    event.preventDefault();
    const pastedData = event.clipboardData?.getData('text');

    if (pastedData && /^\d{6}$/.test(pastedData)) {
      this.codeDigits = pastedData.split('');
      this.error = '';

      // Focus last input
      const inputs = this.codeInputs.toArray();
      inputs[5]?.nativeElement.focus();

      // Auto-submit
      setTimeout(() => this.onVerify(), 300);
    }
  }

  isCodeComplete(): boolean {
    return this.codeDigits.every((digit) => digit !== '');
  }

  onVerify() {
    if (!this.isCodeComplete()) {
      return;
    }

    this.loading = true;
    this.error = '';
    const code = this.codeDigits.join('');

    // Simulate API call
    setTimeout(() => {
      // For demo purposes, accept "123456" as valid code
      if (code === '123456') {
        this.isVerified = true;
        this.toastService.success('Email verified successfully!');
        setTimeout(() => {
          this.router.navigate(['/onboarding/personal-info']);
        }, 500);
      } else {
        this.loading = false;
        this.error = 'Invalid verification code. Please try again.';
        this.codeDigits = ['', '', '', '', '', ''];
        const inputs = this.codeInputs.toArray();
        inputs[0]?.nativeElement.focus();
      }
    }, 1000);
  }

  onResendCode() {
    if (this.resendCooldown > 0) {
      return;
    }

    this.toastService.success('Verification code sent to ' + this.email);
    this.error = '';
    this.codeDigits = ['', '', '', '', '', ''];

    // Start cooldown
    this.resendCooldown = 60;
    this.cooldownInterval = window.setInterval(() => {
      this.resendCooldown--;
      if (this.resendCooldown <= 0) {
        clearInterval(this.cooldownInterval);
      }
    }, 1000);

    // Focus first input
    const inputs = this.codeInputs.toArray();
    inputs[0]?.nativeElement.focus();
  }

  get currentYear(): number {
    return new Date().getFullYear();
  }
}
