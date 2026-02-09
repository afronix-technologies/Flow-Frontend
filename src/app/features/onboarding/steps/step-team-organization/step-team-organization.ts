import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UiInput } from '../../../../shared/ui/ui-input/ui-input';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiChip } from '../../../../shared/ui/ui-chip/ui-chip';
import { LucideAngularModule } from 'lucide-angular';
import { UiAuthHeader } from '../../../../shared/ui/ui-auth-header/ui-auth-header';
import { ToastService } from '../../../../shared/ui/ui-toast/toast';

import { Title, Meta } from '@angular/platform-browser';

import { UiStepper } from '../../../../shared/ui/ui-stepper/ui-stepper';

@Component({
  selector: 'app-step-team-organization',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    LucideAngularModule,
    UiInput,
    UiButton,
    UiChip,
    UiAuthHeader,
    UiStepper,
  ],
  templateUrl: './step-team-organization.html',
})
export class StepTeamOrganization {
  departmentName = '';
  departments: string[] = [
    'Digital System',
    'Marketing',
    'Energy Access',
    'Administration',
    'Research and Development',
  ];
  loading = false;

  constructor(
    private router: Router,
    private toastService: ToastService,
    private titleService: Title,
    private metaService: Meta,
  ) {
    this.titleService.setTitle('Team Organization - Flow');
    this.metaService.updateTag({
      name: 'description',
      content: 'Define your team structure. Add departments to organize your workflow.',
    });
  }

  goBack() {
    this.router.navigate(['/onboarding/personal-info']);
  }

  addDepartment() {
    if (!this.departmentName) return;

    if (this.departments.includes(this.departmentName)) {
      this.toastService.error(`Department "${this.departmentName}" already exists`);
      return;
    }

    this.departments.push(this.departmentName);
    this.toastService.success(`Added ${this.departmentName} department`);
    this.departmentName = '';
  }

  removeDepartment(dept: string) {
    this.departments = this.departments.filter((d) => d !== dept);
    this.toastService.info(`Removed ${dept}`);
  }

  onContinue() {
    this.loading = true;
    setTimeout(() => {
      this.router.navigate(['/onboarding/choose-template']);
    }, 500);
  }

  onSkip() {
    this.router.navigate(['/onboarding/choose-template']);
  }

  get currentYear(): number {
    return new Date().getFullYear();
  }
}
