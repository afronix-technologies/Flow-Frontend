import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { UiInput } from '@shared/ui/ui-input/ui-input';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiCard } from '@shared/ui/ui-card/ui-card';

@Component({
  selector: 'app-forgot-password-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, UiInput, UiButton, UiCard],
  templateUrl: './forgot-password-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgotPasswordPage {
  // Reactive form
  private fb = inject(FormBuilder);
  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  // UI state as signals
  loading = signal(false);
  submitted = signal(false);

  private router = inject(Router);

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    const { email } = this.form.getRawValue();

    // Simulate API call
    setTimeout(() => {
      this.loading.set(false);
      this.submitted.set(true);
      console.log('Password reset email sent to:', email);
    }, 1500);
  }

  goBack() {
    this.router.navigate(['/auth/login']);
  }
}
