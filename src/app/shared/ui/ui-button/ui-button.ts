import { Component, input, ChangeDetectionStrategy, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonStyleMap {
  size: Record<ButtonSize, string>;
  variant: Record<ButtonVariant, string>;
  icon: Record<ButtonSize, string>;
}

const BUTTON_STYLE_MAP: ButtonStyleMap = {
  size: {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm h-10',
    lg: 'px-6 py-2.5 text-base',
  },
  variant: {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500',
    secondary: 'bg-blue-50 text-blue-700 hover:bg-blue-100 focus:ring-blue-500',
    outline: 'border border-slate-300 bg-transparent text-slate-700 hover:bg-slate-50 focus:ring-slate-400',
    ghost: 'bg-transparent text-slate-600 hover:bg-slate-100 focus:ring-slate-400',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
  },
  icon: {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  },
};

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
  size = input<ButtonSize>('md');
  type = input<'button' | 'submit' | 'reset'>('button');
  disabled = input<boolean>(false);
  loading = input<boolean>(false);
  fullWidth = input<boolean>(false);
  icon = input<string>();

  classes = computed(() => {
    const baseClasses =
      'inline-flex gap-2 items-center justify-center rounded-lg cursor-pointer font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-1 disabled:opacity-50 disabled:cursor-not-allowed';

    const sizeClass = BUTTON_STYLE_MAP.size[this.size()];
    const variantClass = BUTTON_STYLE_MAP.variant[this.variant()];
    const fullWidthClass = this.fullWidth() ? 'w-full' : '';

    return `${baseClasses} ${sizeClass} ${variantClass} ${fullWidthClass}`;
  });

  iconClass = computed(() => BUTTON_STYLE_MAP.icon[this.size()]);
}
