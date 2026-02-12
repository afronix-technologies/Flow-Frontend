import { CommonModule } from '@angular/common';
import { Component, input, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'ui-auth-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-auth-header.html',
  styleUrls: ['./ui-auth-header.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiAuthHeader {
  title = input<string>('');
  subtitle = input<string>('');
  emphasis = input<string>('');
  align = input<'center' | 'left'>('center');
}
