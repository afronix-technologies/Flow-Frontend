import { Component, ChangeDetectionStrategy, inject, signal, DestroyRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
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
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  loading = signal(false);
  submitted = signal(false);

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);

    const timerId = setTimeout(() => {
      this.loading.set(false);
      this.submitted.set(true);
    }, 1500);

    this.destroyRef.onDestroy(() => clearTimeout(timerId));
  }

  goBack() {
    this.router.navigate(['/auth/login']);
  }
}
