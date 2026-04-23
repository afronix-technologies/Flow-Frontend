import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

export interface UiTabItem {
  value: string;
  label: string;
  icon?: string;
  disabled?: boolean;
}

@Component({
  selector: 'ui-tabs',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-tabs.html',
  styleUrl: './ui-tabs.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiTabs {
  items = input<UiTabItem[]>([]);
  activeValue = input<string | null>(null);
  fullWidth = input<boolean>(false);

  valueChange = output<string>();

  protected isActive(value: string): boolean {
    return this.activeValue() === value;
  }

  protected onSelect(item: UiTabItem): void {
    if (item.disabled || this.isActive(item.value)) {
      return;
    }

    this.valueChange.emit(item.value);
  }
}
