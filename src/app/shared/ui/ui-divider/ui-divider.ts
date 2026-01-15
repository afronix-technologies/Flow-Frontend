import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'ui-divider',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-divider.html',
  styleUrls: ['./ui-divider.css'],
})
export class UiDivider {
  @Input() label: string = '';
}
