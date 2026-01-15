import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { UiButton } from '../../../../shared/ui/ui-button/ui-button';
import { LucideAngularModule } from 'lucide-angular';
import { Title, Meta } from '@angular/platform-browser';

@Component({
  selector: 'app-step-completion',
  standalone: true,
  imports: [CommonModule, UiButton, LucideAngularModule],
  templateUrl: './step-completion.html',
})
export class StepCompletion {
  isPreparing = false;

  constructor(private router: Router, private titleService: Title, private metaService: Meta) {
    this.titleService.setTitle('All Set - Flow');
    this.metaService.updateTag({
      name: 'description',
      content: 'Onboarding complete. Welcome to Flow.',
    });
  }

  onGoToDashboard() {
    this.isPreparing = true;

    // Simulate initial setup/loading time
    setTimeout(() => {
      this.router.navigate(['/dashboard']);
    }, 2500);
  }
}
