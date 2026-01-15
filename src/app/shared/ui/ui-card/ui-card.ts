import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ui-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-card.html',
  styleUrls: ['./ui-card.css'],
})
export class UiCard {
  @Input() padding: string = 'p-6';
}
