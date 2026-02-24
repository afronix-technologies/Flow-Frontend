/**
 * Sidebar Icon Rail Component
 *
 * Renders the narrow vertical icon column on the far left of the sidebar.
 * Each item is displayed as a PrimeIcon with a label below it.
 * Uses Tailwind CSS for styling — no border lines on the rail.
 *
 * @example
 * ```html
 * <sidebar-icon-rail
 *   [groups]="navGroups"
 *   [activeKey]="selectedKey()"
 *   (selected)="onGroupSelected($event)"
 * />
 * ```
 */

import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { NgClass } from '@angular/common';

import { SidebarNavGroup } from '@core/models/sidebar.models';
import { getSidebarIcon } from '@shared/icons/sidebar-icon-mapper';

@Component({
  selector: 'sidebar-icon-rail',
  standalone: true,
  imports: [NgClass],
  templateUrl: './sidebar-icon-rail.html',
  styleUrl: './sidebar-icon-rail.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarIconRail {
  /** All top-level navigation groups to display */
  groups = input.required<SidebarNavGroup[]>();

  /** The key of the currently active/selected group */
  activeKey = input<string>('');

  /** Emits the key of the group when it is clicked */
  selected = output<string>();

  /**
   * Resolve the PrimeIcons class for a navigation group via the icon mapper.
   *
   * @param group - The navigation group
   * @returns PrimeIcons class suffix (e.g. 'pi-home')
   */
  getIconClass(group: SidebarNavGroup): string {
    return group.icon ?? getSidebarIcon(group.key);
  }

  /**
   * Handle click on a rail item.
   * Emits the group key to the parent component.
   *
   * @param group - The clicked navigation group
   */
  onSelect(group: SidebarNavGroup): void {
    this.selected.emit(group.key);
  }
}
