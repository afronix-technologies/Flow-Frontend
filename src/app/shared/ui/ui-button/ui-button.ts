import { Component, input, ChangeDetectionStrategy, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'ui-button',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-button.html',
  styleUrls: ['./ui-button.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiButton {
  variant = input<ButtonVariant>('primary');
  size    = input<ButtonSize>('md');
  type    = input<'button' | 'submit' | 'reset'>('button');
  disabled  = input<boolean>(false);
  loading   = input<boolean>(false);
  fullWidth = input<boolean>(false);
  icon = input<string>();

  classes = computed(() => [
    'btn',
    `btn-${this.size()}`,
    `btn-${this.variant()}`,
    this.fullWidth() ? 'btn-full' : '',
  ].filter(Boolean).join(' '));
}
