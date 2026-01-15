import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UiInput } from '../../../../shared/ui/ui-input/ui-input';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { UiCard } from '../../../../shared/ui/ui-card/ui-card';

@Component({
  selector: 'app-step-personal-info',
  standalone: true,
  imports: [CommonModule, FormsModule, UiInput, UiButton, UiCard],
  templateUrl: './step-personal-info.html',
  styleUrls: ['./step-personal-info.css'],
})
export class StepPersonalInfo {
  role = '';
  phone = '';
  loading = false;

  constructor(private router: Router) {}

  onContinue() {
    this.loading = true;
    setTimeout(() => {
      this.router.navigate(['/onboarding/workspace']);
    }, 500);
  }
}
