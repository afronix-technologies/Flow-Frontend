import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UiInput } from '../../../shared/ui/ui-input/ui-input';
import { UiButton } from '../../../shared/ui/ui-button/ui-button';
import { UiCard } from '../../../shared/ui/ui-card/ui-card';
import { UiDivider } from '../../../shared/ui/ui-divider/ui-divider';
import { UiSocialButton } from '../../../shared/ui/ui-social-button/ui-social-button';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-login-page',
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
    TranslateModule,
  ],
  templateUrl: './login-page.html',
  styleUrls: ['./login-page.css'],
})
export class LoginPage {
  email = '';
  password = '';
  loading = false;

  onSubmit() {
    this.loading = true;
    // Simulate API call
    setTimeout(() => {
      this.loading = false;
      console.log('Login submitted:', { email: this.email, password: this.password });
    }, 1500);
  }

  onSocialLogin(provider: string) {
    console.log('Social login:', provider);
  }
}
