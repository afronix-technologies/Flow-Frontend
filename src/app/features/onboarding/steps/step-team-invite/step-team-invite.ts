import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UiInput } from '../../../../shared/ui/ui-input/ui-input';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiAuthHeader } from '../../../../shared/ui/ui-auth-header/ui-auth-header';
import { LucideAngularModule } from 'lucide-angular';
import { Title, Meta } from '@angular/platform-browser';
import { ToastService } from '../../../../shared/ui/ui-toast/toast';
import { UiStepper } from '../../../../shared/ui/ui-stepper/ui-stepper';

@Component({
  selector: 'app-step-team-invite',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    UiInput,
    UiButton,
    UiAuthHeader,
    LucideAngularModule,
    UiStepper,
  ],
  templateUrl: './step-team-invite.html',
})
export class StepTeamInvite {
  private readonly router = inject(Router);
  private readonly titleService = inject(Title);
  private readonly metaService = inject(Meta);
  private readonly toastService = inject(ToastService);

  emailList: string[] = ['', '', ''];
  loading = false;

  constructor() {
    this.titleService.setTitle('Invite Team - Flow');
    this.metaService.updateTag({
      name: 'description',
      content: 'Invite your team members to Flow.',
    });
  }

  addEmailField() {
    this.emailList.push('');
  }

  trackByIndex(index: number, obj: any): any {
    return index;
  }

  goBack() {
    this.router.navigate(['/onboarding/choose-template']);
  }

  onContinue() {
    this.loading = true;
    const invites = this.emailList.filter((e) => e.trim().length > 0);

    if (invites.length > 0) {
      this.toastService.success(`Sent invites to ${invites.length} people`);
    }

    setTimeout(() => {
      this.router.navigate(['/onboarding/all-set']);
    }, 800);
  }

  onSkip() {
    this.router.navigate(['/onboarding/all-set']);
  }

  get currentYear(): number {
    return new Date().getFullYear();
  }
}
