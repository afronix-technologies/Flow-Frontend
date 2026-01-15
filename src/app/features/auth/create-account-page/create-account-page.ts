import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UiButton } from '../../../shared/ui/ui-button/ui-button';
import { UiInput } from '../../../shared/ui/ui-input/ui-input';
import { UiAuthHeader } from '../../../shared/ui/ui-auth-header/ui-auth-header';
import { ToastService } from '../../../shared/ui/ui-toast/toast';

import { Title, Meta } from '@angular/platform-browser';

@Component({
  selector: 'app-create-account-page',
  standalone: true,
  imports: [CommonModule, FormsModule, UiButton, UiInput, UiAuthHeader],
  templateUrl: './create-account-page.html',
})
export class CreateAccountPage {
  email = '';
  companyName = '';

  emailError = '';

  constructor(
    private router: Router,
    private toastService: ToastService,
    private titleService: Title,
    private metaService: Meta
  ) {
    this.titleService.setTitle('Create your Flow account - Flow');
    this.metaService.updateTag({
      name: 'description',
      content:
        'Sign up for Flow to start tracking time, managing teams, and boosting productivity.',
    });
  }

  validateEmail() {
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
    if (this.email && !emailPattern.test(this.email)) {
      this.emailError = 'Please enter a valid email address';
    } else {
      this.emailError = '';
    }
  }

  goBack() {
    this.router.navigate(['/auth/welcome']);
  }

  onContinue() {
    this.validateEmail(); // Ensure validation runs on submit
    if (this.email && this.companyName && !this.emailError) {
      console.log('Continuing with:', { email: this.email, companyName: this.companyName });
      this.router.navigate(['/onboarding/personal-info']);
    } else {
      if (this.emailError) {
        this.toastService.error(this.emailError);
      } else if (!this.email || !this.companyName) {
        this.toastService.error('Please fill in all required fields');
      }
    }
  }

  get currentYear(): number {
    return new Date().getFullYear();
  }
}
