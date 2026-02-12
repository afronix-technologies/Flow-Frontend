import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ui-social-button',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-social-button.html',
  styleUrls: ['./ui-social-button.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiSocialButton {
  provider = input<'google' | 'microsoft' | 'github'>('google');
  onClick = output<void>();
  marginTop = input<string>('');

  get iconUrl(): string {
    // Using simple inline SVGs in template based on provider would be cleaner
    // or we can use generic colored icons
    return '';
  }

  get label(): string {
    switch (this.provider()) {
      case 'google':
        return 'Continue with Google';
      case 'microsoft':
        return 'Continue with Microsoft';
      case 'github':
        return 'Continue with GitHub';
      default:
        return 'Continue';
    }
  }
}
