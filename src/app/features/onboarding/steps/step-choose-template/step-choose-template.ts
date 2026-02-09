import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { LucideAngularModule } from 'lucide-angular';
import { animate, style, transition, trigger } from '@angular/animations';

interface TemplateOption {
  id: string;
  title: string;
  description: string;
  recommended?: boolean;
  iconName: string; // Placeholder for custom SVGs in design, using Lucide for now or custom assets
}

import { Title, Meta } from '@angular/platform-browser';

import { UiStepper } from '../../../../shared/ui/ui-stepper/ui-stepper';

@Component({
  selector: 'app-step-choose-template',
  standalone: true,
  imports: [CommonModule, UiButton, LucideAngularModule, UiStepper],
  templateUrl: './step-choose-template.html',
  animations: [
    trigger('cardAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('0.4s ease-out', style({ opacity: 1, transform: 'translateY(0)' })),
      ]),
    ]),
  ],
})
export class StepChooseTemplate {
  selectedTemplateId = 'project_management'; // Default selection
  loading = false;

  templates: TemplateOption[] = [
    {
      id: 'basic',
      title: 'Basic Time Tracking',
      description:
        'Simple clock-in/out and manual entries for individuals and small teams. Focused on speed and simplicity',
      iconName: 'clock',
    },
    {
      id: 'project_management',
      title: 'Project Management',
      description:
        'Track time against specific tasks, milestones, and client budgets. Best for agencies and contractors',
      recommended: true,
      iconName: 'briefcase',
    },
    {
      id: 'payroll',
      title: 'Payroll & HR Heavy',
      description:
        'Automated timesheet, leave management and integration-ready payroll exports for larger teams',
      iconName: 'users',
    },
  ];

  constructor(
    private router: Router,
    private titleService: Title,
    private metaService: Meta,
  ) {
    this.titleService.setTitle('Choose Template - Flow');
    this.metaService.updateTag({
      name: 'description',
      content:
        'Select a starting template for your workspace. Choose from Basic, Project Management, or Payroll & HR.',
    });
  }

  goBack() {
    this.router.navigate(['/onboarding/team-organization']);
  }

  selectTemplate(id: string) {
    this.selectedTemplateId = id;
  }

  onContinue() {
    this.loading = true;
    setTimeout(() => {
      this.router.navigate(['/onboarding/setup-team']);
    }, 500);
  }

  onSkip() {
    this.router.navigate(['/onboarding/setup-team']);
  }

  get currentYear(): number {
    return new Date().getFullYear();
  }
}
