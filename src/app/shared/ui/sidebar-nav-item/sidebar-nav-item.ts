/**
 * Sidebar Nav Item Component
 *
 * Renders a single navigation link in the submenu panel.
 * Supports collapsible nested children with animated expand/collapse.
 * Uses PrimeIcons for icon rendering and Tailwind CSS for styling.
 *
 * @example
 * ```html
 * <sidebar-nav-item [item]="navItem" [depth]="0" />
 * ```
 */

import { Component, ChangeDetectionStrategy, input, signal } from '@angular/core';
import { NgClass } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { SidebarNavItem as SidebarNavItemModel } from '@core/models/sidebar.models';
import { getSidebarIcon } from '@shared/icons/sidebar-icon-mapper';

@Component({
  selector: 'sidebar-nav-item',
  standalone: true,
  imports: [NgClass, RouterLink, RouterLinkActive],
  templateUrl: './sidebar-nav-item.html',
  styleUrl: './sidebar-nav-item.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarNavItem {
  /** The navigation item data to render */
  item = input.required<SidebarNavItemModel>();

  /** Nesting depth for indentation (0 = top level) */
  depth = input<number>(0);

  /** Whether this item's children are expanded */
  expanded = signal(false);

  /** Whether this item has child navigation items */
  get hasChildren(): boolean {
    const children = this.item().children;
    return !!children && children.length > 0;
  }

  /** Resolve the PrimeIcons class for this item via the icon mapper */
  get iconClass(): string {
    return this.item().icon ?? getSidebarIcon(this.item().key);
  }

  /** Toggle the expanded/collapsed state of children */
  toggleExpanded(): void {
    this.expanded.update((v) => !v);
  }
}
