import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { UiStepper } from '../../../shared/ui/ui-stepper/ui-stepper';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-onboarding-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, UiStepper],
  templateUrl: './onboarding-layout.html',
  styleUrls: ['./onboarding-layout.css'],
})
export class OnboardingLayout {
  currentStep = 1;
  totalSteps = 6;
  showStepper = true;

  constructor(private router: Router) {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.updateStep(event.url);
      });

    // Initial check
    this.updateStep(this.router.url);
  }

  updateStep(url: string) {
    if (url.includes('welcome')) {
      this.showStepper = false;
    } else {
      this.showStepper = true;
      if (url.includes('personal-info')) this.currentStep = 1;
      if (url.includes('workspace')) this.currentStep = 2;
      if (url.includes('team-invite')) this.currentStep = 3;
      // Add more steps mapping as needed
    }
  }
}
