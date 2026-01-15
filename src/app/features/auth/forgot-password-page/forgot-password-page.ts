import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UiInput } from '../../../shared/ui/ui-input/ui-input';
import { UiButton } from '../../../shared/ui/ui-button/ui-button';
import { UiCard } from '../../../shared/ui/ui-card/ui-card';

@Component({
  selector: 'app-forgot-password-page',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, UiInput, UiButton, UiCard],
  templateUrl: './forgot-password-page.html',
  styleUrls: ['./forgot-password-page.css'],
})
export class ForgotPasswordPage {
  email = '';
  loading = false;
  submitted = false;

  onSubmit() {
    this.loading = true;
    setTimeout(() => {
      this.loading = false;
      this.submitted = true;
    }, 1500);
  }
}
