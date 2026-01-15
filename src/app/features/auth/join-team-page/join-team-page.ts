import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { UiButton } from '../../../shared/ui/ui-button/ui-button';
import { UiInput } from '../../../shared/ui/ui-input/ui-input';

@Component({
  selector: 'app-join-team-page',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, UiButton, UiInput],
  templateUrl: './join-team-page.html',
})
export class JoinTeamPage {
  inviteCodeOrEmail = '';

  constructor(private router: Router) {}

  goBack() {
    this.router.navigate(['/auth/welcome']);
  }

  onSearch() {
    if (this.inviteCodeOrEmail) {
      console.log('Searching for:', this.inviteCodeOrEmail);
      // TODO: Implement search logic
    }
  }

  get currentYear(): number {
    return new Date().getFullYear();
  }
}
