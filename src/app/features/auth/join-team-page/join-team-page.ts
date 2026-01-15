import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { UiButton } from '../../../shared/ui/ui-button/ui-button';
import { UiInput } from '../../../shared/ui/ui-input/ui-input';

import { Title, Meta } from '@angular/platform-browser';

@Component({
  selector: 'app-join-team-page',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, UiButton, UiInput],
  templateUrl: './join-team-page.html',
})
export class JoinTeamPage {
  inviteCodeOrEmail = '';

  constructor(private router: Router, private titleService: Title, private metaService: Meta) {
    this.titleService.setTitle('Join an existing team - Flow');
    this.metaService.updateTag({
      name: 'description',
      content:
        'Join your organization on Flow. Enter your invite code or work email to get started.',
    });
  }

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
