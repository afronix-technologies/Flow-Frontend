import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UiButton } from '../../../shared/ui/ui-button/ui-button';
import { UiInput } from '../../../shared/ui/ui-input/ui-input';

@Component({
  selector: 'app-create-account-page',
  standalone: true,
  imports: [CommonModule, FormsModule, UiButton, UiInput],
  templateUrl: './create-account-page.html',
})
export class CreateAccountPage {
  email = '';
  companyName = '';

  constructor(private router: Router) {}

  goBack() {
    this.router.navigate(['/auth/welcome']);
  }

  onContinue() {
    if (this.email && this.companyName) {
      console.log('Continuing with:', { email: this.email, companyName: this.companyName });
      // TODO: Navigate to next step or call API
    }
  }

  get currentYear(): number {
    return new Date().getFullYear();
  }
}
