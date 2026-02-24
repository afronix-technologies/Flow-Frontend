/**
 * Sidebar Icon Mapper
 *
 * Maps logical sidebar navigation keys to PrimeIcons CSS class names.
 * The backend does not know which icons to use, so this mapper
 * bridges the gap between backend keys and frontend icon classes.
 *
 * Uses PrimeIcons (https://primeng.org/icons) which are loaded globally
 * via `angular.json` styles array.
 *
 * To add a new mapping:
 * 1. Add the key → icon-class entry to `SIDEBAR_ICON_MAP` below
 * 2. Browse available icons at: https://primeng.org/icons
 *
 * @example
 * ```typescript
 * getSidebarIcon('dashboard');  // returns 'pi-home'
 * getSidebarIcon('unknown');    // returns 'pi-circle' (fallback)
 * ```
 */

/** Map of navigation keys to PrimeIcons class suffixes (without the `pi ` prefix) */
const SIDEBAR_ICON_MAP: Record<string, string> = {
  // Top-level navigation groups
  dashboard: 'pi-home',
  teams: 'pi-users',
  projects: 'pi-folder',
  reports: 'pi-chart-bar',
  'time-tracking': 'pi-clock',
  analytics: 'pi-chart-line',
  notifications: 'pi-bell',
  settings: 'pi-cog',
  sync: 'pi-sync',

  // Submenu items
  search: 'pi-search',
  general: 'pi-sliders-h',
  'work-policies': 'pi-clipboard',
  features: 'pi-th-large',
  privacy: 'pi-shield',
  employees: 'pi-users',
  departments: 'pi-building',
  attendance: 'pi-calendar-clock',
  payroll: 'pi-wallet',
  leave: 'pi-calendar',
  recruitment: 'pi-user-plus',
  performance: 'pi-chart-line',
  training: 'pi-graduation-cap',
  documents: 'pi-file',
  approvals: 'pi-check-circle',
  announcements: 'pi-megaphone',
  'task-management': 'pi-list-check',
  calendar: 'pi-calendar',
  messaging: 'pi-comments',
};

/** Default fallback icon when no mapping exists */
const FALLBACK_ICON = 'pi-circle';

/**
 * Resolves a sidebar navigation key to its corresponding PrimeIcons class suffix.
 * Returns the class WITHOUT the `pi ` prefix — caller should use `pi ${result}`.
 *
 * @param key - The logical key from the sidebar configuration
 * @returns The PrimeIcons class suffix (e.g. 'pi-home')
 */
export function getSidebarIcon(key: string): string {
  return SIDEBAR_ICON_MAP[key] ?? FALLBACK_ICON;
}

/**
 * Checks if a sidebar key has a registered icon mapping.
 *
 * @param key - The logical key to check
 * @returns `true` if a mapping exists
 */
export function hasSidebarIcon(key: string): boolean {
  return key in SIDEBAR_ICON_MAP;
}
