import { Component, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { UiButton } from '../../../shared/ui/ui-button/ui-button';
import { UiInput } from '../../../shared/ui/ui-input/ui-input';

import { Title, Meta } from '@angular/platform-browser';

@Component({
  selector: 'app-join-team-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, LucideAngularModule, UiButton, UiInput],
  templateUrl: './join-team-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class JoinTeamPage {
  // Reactive form
  private fb = inject(FormBuilder);
  form = this.fb.nonNullable.group({
    inviteCodeOrEmail: ['', [Validators.required]],
  });

  private router = inject(Router);
  private titleService = inject(Title);
  private metaService = inject(Meta);

  constructor() {
    this.titleService.setTitle('Join an existing team - Flow');
    this.metaService.updateTag({
      name: 'description',
      content:
        'Join your organization on Flow. Enter your invite code or work email to get started.',
    });
  }

  goBack() {
    this.router.navigate(['/auth/welcome']);
  }

  onSearch() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { inviteCodeOrEmail } = this.form.getRawValue();
    // TODO: Implement search logic used inviteCodeOrEmail
  }

  get currentYear(): number {
    return new Date().getFullYear();
  }

  get isFormValid(): boolean {
    return this.form.valid;
  }
}
