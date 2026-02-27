import {
  Component,
  ChangeDetectionStrategy,
  inject,
  signal,
  computed,
  input,
  output,
  OnInit,
  ElementRef,
  HostListener,
  PLATFORM_ID,
  DestroyRef,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';

import { SidebarConfig, SidebarNavGroup, SidebarNavItem } from '@core/models/sidebar.models';
import { SidebarService } from '@core/services/sidebar.service';
import { getSidebarIcon } from '@shared/icons/sidebar-icon-mapper';

interface FlatNavItem {
  key: string;
  label: string;
  route: string;
  groupLabel: string;
}

@Component({
  selector: 'dashboard-header',
  standalone: true,
  templateUrl: './dashboard-header.html',
  styleUrl: './dashboard-header.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardHeader implements OnInit {
  private readonly sidebarService = inject(SidebarService);
  private readonly router = inject(Router);
  private readonly elementRef = inject(ElementRef);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  showMenuButton = input<boolean>(false);
  menuClick = output<void>();

  config = signal<SidebarConfig | null>(null);
  dropdownOpen = signal(false);
  searchQuery = signal('');
  selectedLabel = signal('Organization Setting');

  /** Flatten all navigable items for easy search and display */
  allItems = computed<FlatNavItem[]>(() => {
    const groups = this.config()?.navigation ?? [];
    const items: FlatNavItem[] = [];

    for (const group of groups) {
      if (group.children && group.children.length > 0) {
        this.flattenChildren(group.children, group.label, items);
      } else if (group.route) {
        items.push({ key: group.key, label: group.label, route: group.route, groupLabel: '' });
      }
    }
    return items;
  });

  filteredItems = computed<FlatNavItem[]>(() => {
    const query = this.searchQuery().toLowerCase().trim();
    const items = this.allItems();
    if (!query) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(query) || item.groupLabel.toLowerCase().includes(query),
    );
  });

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.sidebarService.getNavigation().subscribe({
        next: (config) => {
          this.config.set(config);
          this.syncLabelFromRoute();
        },
      });

      // Keep the header label in sync with route changes (e.g. sidebar navigation)
      this.router.events
        .pipe(
          filter((e): e is NavigationEnd => e instanceof NavigationEnd),
          takeUntilDestroyed(this.destroyRef),
        )
        .subscribe(() => this.syncLabelFromRoute());
    }
  }

  toggleDropdown(): void {
    this.dropdownOpen.update((v) => !v);
    if (this.dropdownOpen()) {
      this.searchQuery.set('');
    }
  }

  getIconClass(key: string): string {
    return getSidebarIcon(key);
  }

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchQuery.set(value);
  }

  navigateTo(item: FlatNavItem): void {
    this.selectedLabel.set(item.groupLabel ? `${item.groupLabel} — ${item.label}` : item.label);
    this.dropdownOpen.set(false);
    this.searchQuery.set('');
    this.router.navigateByUrl(item.route);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.dropdownOpen.set(false);
    }
  }

  private flattenChildren(
    children: SidebarNavItem[],
    groupLabel: string,
    out: FlatNavItem[],
  ): void {
    for (const child of children) {
      if (child.route) {
        out.push({ key: child.key, label: child.label, route: child.route, groupLabel });
      }
      if (child.children && child.children.length > 0) {
        this.flattenChildren(child.children, groupLabel, out);
      }
    }
  }

  private syncLabelFromRoute(): void {
    const url = this.router.url.split('?')[0];
    const items = this.allItems();

    // Find the most specific (longest route) match
    let best: FlatNavItem | null = null;
    for (const item of items) {
      if (url.startsWith(item.route)) {
        if (!best || item.route.length > best.route.length) {
          best = item;
        }
      }
    }

    if (best) {
      this.selectedLabel.set(best.groupLabel ? `${best.groupLabel} — ${best.label}` : best.label);
    }
  }
}
