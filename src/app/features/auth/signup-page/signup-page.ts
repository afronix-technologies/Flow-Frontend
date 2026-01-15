import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UiInput } from '../../../shared/ui/ui-input/ui-input';
import { UiButton } from '../../../shared/ui/ui-button/ui-button';
import { UiCard } from '../../../shared/ui/ui-card/ui-card';
import { UiDivider } from '../../../shared/ui/ui-divider/ui-divider';
import { UiSocialButton } from '../../../shared/ui/ui-social-button/ui-social-button';

@Component({
  selector: 'app-signup-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    FormsModule,
    UiInput,
    UiButton,
    UiCard,
    UiDivider,
    UiSocialButton,
  ],
  templateUrl: './signup-page.html',
  styleUrls: ['./signup-page.css'],
})
export class SignupPage {
  name = '';
  email = '';
  password = '';
  loading = false;

  onSubmit() {
    this.loading = true;
    setTimeout(() => {
      this.loading = false;
      console.log('Signup submitted:', { name: this.name, email: this.email });
    }, 1500);
  }

  onSocialLogin(provider: string) {
    console.log('Social signup:', provider);
  }
}
