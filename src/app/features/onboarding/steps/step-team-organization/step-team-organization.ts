import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UiInput } from '../../../../shared/ui/ui-input/ui-input';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiChip } from '../../../../shared/ui/ui-chip/ui-chip';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-step-team-organization',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, UiInput, UiButton, UiChip],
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

  constructor(private router: Router) {}

  goBack() {
    this.router.navigate(['/onboarding/personal-info']);
  }

  addDepartment() {
    if (this.departmentName && !this.departments.includes(this.departmentName)) {
      this.departments.push(this.departmentName);
      this.departmentName = '';
    }
  }

  removeDepartment(dept: string) {
    this.departments = this.departments.filter((d) => d !== dept);
  }

  onContinue() {
    this.loading = true;
    setTimeout(() => {
      this.router.navigate(['/onboarding/choose-template']);
    }, 500);
  }

  get currentYear(): number {
    return new Date().getFullYear();
  }
}
