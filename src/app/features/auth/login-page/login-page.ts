import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UiInput } from '@shared/ui/ui-input/ui-input';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiCard } from '@shared/ui/ui-card/ui-card';
import { UiDivider } from '@shared/ui/ui-divider/ui-divider';
import { UiSocialButton } from '@shared/ui/ui-social-button/ui-social-button';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '@core/services/auth.service';
import { ToastService } from '@shared/ui/ui-toast/toast';
import { LoginDto } from '@core/models/auth.models';
import { DomainService } from '@core/services/domain.service';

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

  constructor(
    private authService: AuthService,
    private router: Router,
    private toastService: ToastService,
    private domainService: DomainService,
  ) {}

  onSubmit() {
    this.loading = true;
    const loginDto: LoginDto = {
      email: this.email,
      password: this.password,
    };

    this.authService.login(loginDto).subscribe({
      next: (response) => {
        this.loading = false;
        // Store session metadata
        this.authService.saveSession(response);

        this.toastService.success('Login successful!');

        // Check if we need to redirect to a subdomain
        if (response.organization?.slug && !this.domainService.isSubdomain()) {
          const orgUrl = this.domainService.buildOrganizationUrl(response.organization.slug);
          console.log(orgUrl);
          // Append /dashboard to the new origin
          window.location.href = `${orgUrl}/dashboard`;
        } else {
          this.router.navigate(['/dashboard']);
        }
      },
      error: (error) => {
        this.loading = false;
        console.error('Login error:', error);
        this.toastService.error(error.error?.message || 'Invalid credentials');
      },
    });
  }

  onSocialLogin(provider: string) {
    console.log('Social login:', provider);
  }
}
