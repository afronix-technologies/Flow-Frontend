import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ui-divider',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-divider.html',
  styleUrls: ['./ui-divider.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiDivider {
  label = input<string>('');
}
