/**
 * Sidebar Navigation Data Models
 *
 * These interfaces define the expected shape of the sidebar configuration
 * that will come from the backend. Until the endpoint is ready, mock data
 * in `@core/data/sidebar-mock-data.ts` implements these interfaces.
 *
 * @example Backend JSON shape:
 * ```json
 * {
 *   "role": "admin",
 *   "navigation": [
 *     {
 *       "key": "dashboard",
 *       "label": "Dashboard",
 *       "route": "/dashboard",
 *       "children": []
 *     }
 *   ]
 * }
 * ```
 */

/**
 * A single navigation link within a sidebar group.
 * Supports optional nested children for collapsible sub-sections.
 */
export interface SidebarNavItem {
  /** Unique identifier for this item — also used by the icon mapper */
  key: string;

  /** Display label shown in the UI */
  label: string;

  /** Optional Lucide icon key override (falls back to icon mapper if omitted) */
  icon?: string;

  /** Router path for this item */
  route?: string;

  /** Optional nested children for collapsible sub-groups */
  children?: SidebarNavItem[];
}

/**
 * A top-level navigation group in the sidebar icon rail.
 * Each group can have child items displayed in the submenu panel.
 */
export interface SidebarNavGroup {
  /** Unique identifier — used by the icon mapper to resolve the icon */
  key: string;

  /** Display label shown below the icon in the rail */
  label: string;

  /** Optional Lucide icon key override (falls back to icon mapper if omitted) */
  icon?: string;

  /** Optional direct route (if the group itself is navigable) */
  route?: string;

  /** Child navigation items shown in the submenu panel */
  children?: SidebarNavItem[];
}

/**
 * Root sidebar configuration object returned by the backend.
 * Contains the user's role and their personalised navigation tree.
 */
export interface SidebarConfig {
  /** The role this configuration applies to (e.g. 'admin', 'hrm_employee', 'management') */
  role: string;

  /** Top-level navigation groups rendered in the icon rail */
  navigation: SidebarNavGroup[];
}
