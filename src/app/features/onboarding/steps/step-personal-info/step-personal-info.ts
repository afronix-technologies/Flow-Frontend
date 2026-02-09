import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UiInput } from '../../../../shared/ui/ui-input/ui-input';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiSelect, SelectOption } from '../../../../shared/ui/ui-select/ui-select';
import { UiStepper } from '../../../../shared/ui/ui-stepper/ui-stepper';
import { LucideAngularModule } from 'lucide-angular';
import { UiAuthHeader } from '../../../../shared/ui/ui-auth-header/ui-auth-header';

import { Title, Meta } from '@angular/platform-browser';

@Component({
  selector: 'app-step-personal-info',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    LucideAngularModule,
    UiInput,
    UiButton,
    UiAuthHeader,
    UiSelect,
    UiStepper,
  ],
  templateUrl: './step-personal-info.html',
})
export class StepPersonalInfo {
  firstName = '';
  lastName = '';
  role = '';
  loading = false;

  roleOptions: SelectOption[] = [
    { label: 'Software Engineer', value: 'engineer' },
    { label: 'Product Manager', value: 'pm' },
    { label: 'Designer', value: 'designer' },
    { label: 'Founder / Executive', value: 'founder' },
    { label: 'Marketing', value: 'marketing' },
    { label: 'Sales', value: 'sales' },
    { label: 'Other', value: 'other' },
  ];

  constructor(
    private router: Router,
    private titleService: Title,
    private metaService: Meta,
  ) {
    this.titleService.setTitle('Tell us about yourself - Flow');
    this.metaService.updateTag({
      name: 'description',
      content: 'Personalize your Flow experience. Enter your name and role.',
    });
  }

  goBack() {
    // Navigate back to create account (or login/welcome depending on flow)
    this.router.navigate(['/auth/create-account']); // Assuming this is the previous step
  }

  onContinue() {
    this.loading = true;
    console.log(this.firstName, this.lastName, this.role);

    setTimeout(() => {
      this.router.navigate(['/onboarding/team-organization']);
    }, 500);
  }

  onSkip() {
    this.router.navigate(['/onboarding/team-organization']);
  }

  get currentYear(): number {
    return new Date().getFullYear();
  }
}
