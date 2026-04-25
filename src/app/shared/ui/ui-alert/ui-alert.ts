import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UiButton } from '../ui-button/ui-button';

export type AlertType = 'info' | 'success' | 'warning' | 'error' | 'danger';
export type AlertSize = 'default' | 'compact';

interface AlertStyles {
  bg: string;
  icon: string;
  badge: string;
}

const ALERT_STYLE_MAP: Record<AlertType, AlertStyles> = {
  info: {
    bg: 'bg-linear-to-r from-blue-900 to-blue-800',
    icon: 'text-blue-200',
    badge: 'bg-white/15',
  },
  success: {
    bg: 'bg-linear-to-r from-emerald-900 to-emerald-800',
    icon: 'text-emerald-200',
    badge: 'bg-white/15',
  },
  warning: {
    bg: 'bg-linear-to-r from-amber-900 to-amber-800',
    icon: 'text-amber-200',
    badge: 'bg-white/15',
  },
  error: {
    bg: 'bg-linear-to-r from-orange-900 to-orange-800',
    icon: 'text-orange-200',
    badge: 'bg-white/15',
  },
  danger: {
    bg: 'bg-linear-to-r from-rose-900 to-rose-800',
    icon: 'text-rose-200',
    badge: 'bg-white/15',
  },
};

@Component({
  selector: 'ui-alert',
  standalone: true,
  imports: [CommonModule, UiButton],
  templateUrl: './ui-alert.html',
  styleUrl: './ui-alert.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiAlert {
  // Inputs
  type = input<AlertType>('info');
  size = input<AlertSize>('default');
  title = input<string>();
  description = input<string>();
  icon = input<string>();
  badge = input<string>();
  actionLabel = input<string>();
  actionIcon = input<string>();

  // Output
  actionClicked = output<void>();

  // Helper to get background gradient based on type
  getBackgroundClass(): string {
    return ALERT_STYLE_MAP[this.type()].bg;
  }

  // Helper to get icon color based on type
  getIconClass(): string {
    return ALERT_STYLE_MAP[this.type()].icon;
  }

  // Helper to get badge background based on type
  getBadgeClass(): string {
    return 'bg-white/15';
  }

  // Helper for padding based on size
  getPaddingClass(): string {
    return this.size() === 'compact' ? 'px-4 py-3' : 'px-6 py-5';
  }

  // Helper for title size based on size
  getTitleClass(): string {
    const baseClass = 'font-semibold';
    return this.size() === 'compact' ? `text-base ${baseClass}` : `text-lg ${baseClass}`;
  }

  // Helper for description size based on size
  getDescriptionClass(): string {
    const baseClass = 'text-white/80 mt-1';
    return this.size() === 'compact' ? `text-xs ${baseClass}` : `text-sm ${baseClass}`;
  }

  // Helper for icon size based on size
  getIconSizeClass(): string {
    return this.size() === 'compact' ? 'text-lg' : 'text-2xl';
  }

  onActionClick(): void {
    this.actionClicked.emit();
  }
}
