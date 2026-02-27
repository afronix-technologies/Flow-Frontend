import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ui-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-card.html',
  styleUrls: ['./ui-card.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiCard {
  padding = input<string>('p-2 md:p-6');
  margin = input<string>('mt-4');
}
