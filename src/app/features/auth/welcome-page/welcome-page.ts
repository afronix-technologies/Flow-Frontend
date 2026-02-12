import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router, ActivatedRoute } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

/**
 * WelcomePage Component
 *
 * This is the landing page for the authentication flow.
 * It presents the user with two main options:
 * 1. Join an existing team (Login)
 * 2. Create a new account/team (Signup)
 *
 * It uses pure CSS/Tailwind for styling and displays images located in the public assets.
 */
@Component({
  selector: 'app-welcome-page',
  standalone: true,
  imports: [CommonModule, LucideAngularModule, TranslateModule],
  providers: [],
  templateUrl: './welcome-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WelcomePage {
  // Paths to the images in the public/images/contexts directory
  readonly welcomeImage = '/images/contexts/Welcome.png';
  readonly pageDescription = 'AUTH.WELCOME_PAGE.DESCRIPTION';

  readonly WELCOME_DESCRIPTION = [
    {
      title: 'Setting up my Company',
      description:
        'I want to create a new workspace, manage my team, set budget, and track project progress across the whole organization',
      iconName: 'building-2',
      hrefCtx: {
        title: 'Get started as owner',
        url: '/auth/create-account',
      },
    },
    {
      title: 'Joining an existing team',
      description:
        'I have an invite code or magic link from my employer and wants to start tracking individual time and tasks',
      iconName: 'users',
      hrefCtx: {
        title: 'Join with Invitation code',
        url: '/auth/join-team',
      },
    },
  ];

  private router = inject(Router);
  private route = inject(ActivatedRoute);

  onCardClick(url: string) {
    console.log(url, 'clicked url');
    this.router.navigate([url], { relativeTo: this.route });
  }
}
