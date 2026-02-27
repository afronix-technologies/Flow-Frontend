/**
 * Sidebar Shell Component
 *
 * Top-level sidebar orchestrator that combines the icon rail and
 * submenu panel. Manages:
 * - Which navigation group is currently selected
 * - Whether the submenu panel is visible
 * - Fetching the sidebar config from `SidebarService`
 *
 * Uses PrimeIcons and Tailwind CSS for styling.
 *
 * @example
 * ```html
 * <sidebar-shell />
 * ```
 */

import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
  OnInit,
  PLATFORM_ID,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';

import { SidebarConfig, SidebarNavGroup } from '@core/models/sidebar.models';
import { SidebarService } from '@core/services/sidebar.service';
import { SidebarIconRail } from '@shared/ui/sidebar-icon-rail/sidebar-icon-rail';
import { SidebarSubmenuPanel } from '@shared/ui/sidebar-submenu-panel/sidebar-submenu-panel';

@Component({
  selector: 'sidebar-shell',
  standalone: true,
  imports: [SidebarIconRail, SidebarSubmenuPanel],
  templateUrl: './sidebar-shell.html',
  styleUrl: './sidebar-shell.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SidebarShell implements OnInit {
  private readonly sidebarService = inject(SidebarService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  /** The sidebar configuration loaded from the service */
  config = signal<SidebarConfig | null>(null);

  /** The key of the currently selected navigation group */
  selectedGroupKey = signal<string>('');

  /** Whether the submenu panel is manually collapsed by the user */
  submenuCollapsed = signal(false);

  /** All navigation groups from the config */
  navGroups = computed<SidebarNavGroup[]>(() => {
    return this.config()?.navigation ?? [];
  });

  /** The currently selected group object */
  selectedGroup = computed<SidebarNavGroup | null>(() => {
    const key = this.selectedGroupKey();
    return this.navGroups().find((g) => g.key === key) ?? null;
  });

  /** Whether the submenu panel should be visible (has children AND not manually collapsed) */
  isSubmenuVisible = computed<boolean>(() => {
    const group = this.selectedGroup();
    return !!group && !!group.children && group.children.length > 0 && !this.submenuCollapsed();
  });

  /** Toggle the submenu panel collapse state */
  toggleSubmenu(): void {
    this.submenuCollapsed.update((v) => !v);
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadNavigation();
    }
  }

  /**
   * Handle a group selection from the icon rail.
   * If the group has no children and has a direct route, navigate to it.
   * Otherwise, expand the submenu panel.
   *
   * @param key - The key of the selected group
   */
  onGroupSelected(key: string): void {
    // Toggle off if clicking the already-selected group
    if (this.selectedGroupKey() === key) {
      this.submenuCollapsed.update((v) => !v);
      return;
    }

    this.selectedGroupKey.set(key);
    // Auto-expand if it was manually collapsed
    this.submenuCollapsed.set(false);

    const group = this.navGroups().find((g) => g.key === key);
    if (!group) return;

    if (group.children && group.children.length > 0) {
      // Navigate to the first child's route
      const firstChild = group.children[0];
      if (firstChild.route) {
        this.router.navigateByUrl(firstChild.route);
      }
    } else if (group.route) {
      // Leaf group — navigate directly
      this.router.navigateByUrl(group.route);
    }
  }

  /**
   * Load the sidebar navigation config from the service.
   * Sets the first group as the default selection.
   */
  private loadNavigation(): void {
    this.sidebarService.getNavigation().subscribe({
      next: (config) => {
        this.config.set(config);

        // Default: select the first group that has children, or the first group overall
        const firstWithChildren = config.navigation.find(
          (g) => g.children && g.children.length > 0,
        );
        if (firstWithChildren) {
          this.selectedGroupKey.set(firstWithChildren.key);
        } else if (config.navigation.length > 0) {
          this.selectedGroupKey.set(config.navigation[0].key);
        }
      },
    });
  }
}
