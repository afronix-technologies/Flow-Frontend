import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'ui-auth-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-auth-header.html',
  styleUrls: ['./ui-auth-header.css'],
})
export class UiAuthHeader {
  @Input() title: string = '';
  @Input() subtitle: string = '';
  @Input() emphasis: string = '';
  @Input() align: 'center' | 'left' = 'center';
}
