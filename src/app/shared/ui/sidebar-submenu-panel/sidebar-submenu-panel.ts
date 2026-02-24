/**
 * Sidebar Submenu Panel Component
 *
 * Renders the expandable panel beside the icon rail, showing the
 * child navigation links of the currently selected group.
 * Includes a search input at the top.
 * Uses PrimeIcons and Tailwind CSS for styling.
 *
 * @example
 * ```html
 * <sidebar-submenu-panel [group]="selectedGroup()" />
 * ```
 */

import {
  Component,
  ChangeDetectionStrategy,
  input,
  signal,
  computed,
  HostBinding,
} from '@angular/core';

import {
  SidebarNavGroup,
  SidebarNavItem as SidebarNavItemModel,
} from '@core/models/sidebar.models';
import { SidebarNavItem } from '@shared/ui/sidebar-nav-item/sidebar-nav-item';

@Component({
  selector: 'sidebar-submenu-panel',
  standalone: true,
  imports: [SidebarNavItem],
  templateUrl: './sidebar-submenu-panel.html',
  styleUrl: './sidebar-submenu-panel.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarSubmenuPanel {
  /** The currently selected navigation group whose children to display */
  group = input<SidebarNavGroup | null>(null);

  /** Whether the panel is collapsed */
  collapsed = input<boolean>(false);

  @HostBinding('class.collapsed')
  get isCollapsed(): boolean {
    return this.collapsed();
  }

  /** Search query to filter submenu items */
  searchQuery = signal('');

  /** Filtered children based on the search query */
  filteredChildren = computed<SidebarNavItemModel[]>(() => {
    const g = this.group();
    if (!g) return [];
    const children = g.children ?? [];
    const query = this.searchQuery().toLowerCase().trim();

    if (!query) {
      return children;
    }

    return this.filterItems(children, query);
  });

  /**
   * Update the search query from the input event.
   *
   * @param event - The input event from the search field
   */
  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchQuery.set(target.value);
  }

  /**
   * Recursively filter navigation items by label match.
   *
   * @param items - Items to filter
   * @param query - Search query (lowercase)
   * @returns Filtered items
   */
  private filterItems(items: SidebarNavItemModel[], query: string): SidebarNavItemModel[] {
    return items.reduce<SidebarNavItemModel[]>((result, item) => {
      const labelMatch = item.label.toLowerCase().includes(query);
      const filteredChildren = item.children ? this.filterItems(item.children, query) : [];

      if (labelMatch || filteredChildren.length > 0) {
        result.push({
          ...item,
          children: filteredChildren.length > 0 ? filteredChildren : item.children,
        });
      }

      return result;
    }, []);
  }
}
