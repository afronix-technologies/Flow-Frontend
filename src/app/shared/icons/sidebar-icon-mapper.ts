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
  workforce: 'pi-id-card',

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

  // New Settings Sub-items
  billing: 'pi-credit-card',
  configurations: 'pi-sliders-h',
  integrations: 'pi-plug',
  'audit-log': 'pi-history',
  'api-keys': 'pi-key',
  security: 'pi-lock',
  'data-privacy': 'pi-database',
};

/** Default fallback icon when no mapping exists */
const FALLBACK_ICON = 'pi-circle';

/**
 * Resolves a sidebar navigation key to its corresponding PrimeIcons class suffix.
 * Returns the class WITHOUT the `pi ` prefix — caller should use `pi ${result}`.
 *
 * The backend sends compound child keys in the form `{parent}-{child}` (e.g.
 * `settings-general`, `settings-work-policies`). When an exact match is not
 * found, the function strips the leading parent segment and retries, so
 * existing base-key mappings are reused automatically.
 *
 * @param key - The logical key from the sidebar configuration
 * @returns The PrimeIcons class suffix (e.g. 'pi-home')
 */
export function getSidebarIcon(key: string): string {
  if (SIDEBAR_ICON_MAP[key]) {
    return SIDEBAR_ICON_MAP[key];
  }

  // Strip the first segment (e.g. "settings-work-policies" → "work-policies")
  const dashIndex = key.indexOf('-');
  if (dashIndex !== -1) {
    const childKey = key.slice(dashIndex + 1);
    if (SIDEBAR_ICON_MAP[childKey]) {
      return SIDEBAR_ICON_MAP[childKey];
    }
  }

  return FALLBACK_ICON;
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
