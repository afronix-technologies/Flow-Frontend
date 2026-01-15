import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UiInput } from '../../../../shared/ui/ui-input/ui-input';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiSelect, SelectOption } from '../../../../shared/ui/ui-select/ui-select';
import { LucideAngularModule } from 'lucide-angular';
import { UiAuthHeader } from '../../../../shared/ui/ui-auth-header/ui-auth-header';

@Component({
  selector: 'app-step-personal-info',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, UiInput, UiButton, UiAuthHeader, UiSelect],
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

  constructor(private router: Router) {}

  goBack() {
    // Navigate back to create account (or login/welcome depending on flow)
    this.router.navigate(['/auth/create-account']); // Assuming this is the previous step
  }

  onContinue() {
    this.loading = true;
    setTimeout(() => {
      // Navigate to next step: Team Organization
      this.router.navigate(['/onboarding/team-organization']);
    }, 500);
  }

  get currentYear(): number {
    return new Date().getFullYear();
  }
}
