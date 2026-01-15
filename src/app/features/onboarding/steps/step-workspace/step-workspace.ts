import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UiInput } from '../../../../shared/ui/ui-input/ui-input';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiCard } from '../../../../shared/ui/ui-card/ui-card';

@Component({
  selector: 'app-step-workspace',
  standalone: true,
  imports: [CommonModule, FormsModule, UiInput, UiButton, UiCard],
  templateUrl: './step-workspace.html',
  styleUrls: ['./step-workspace.css'],
})
export class StepWorkspace {
  workspaceName = '';
  workspaceUrl = '';
  loading = false;

  constructor(public router: Router) {}

  onContinue() {
    this.loading = true;
    setTimeout(() => {
      this.router.navigate(['/onboarding/team-invite']);
    }, 500);
  }
}
