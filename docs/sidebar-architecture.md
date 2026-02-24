# Sidebar Architecture Guide

A complete walkthrough of how the sidebar system works, why each piece exists, and how data flows from configuration to rendered UI.

---

## Table of Contents

1. [High-Level Overview](#high-level-overview)
2. [Data Models](#data-models)
3. [Mock Data & Role-Based Config](#mock-data--role-based-config)
4. [Service Layer](#service-layer)
5. [Component Hierarchy](#component-hierarchy)
6. [Icon System](#icon-system)
7. [Routing Integration](#routing-integration)
8. [Header Dropdown](#header-dropdown)
9. [File Map](#file-map)

---

## High-Level Overview

The sidebar is a **role-based, data-driven navigation system**. The idea is simple:

1. A user logs in and has a **role** (admin, manager, employee)
2. Based on that role, the backend (currently mocked) returns a **navigation config** — a tree of groups and items
3. The sidebar **renders that config** as an icon rail + expandable submenu panel
4. The header also reads the **same config** to power its "Organization Setting" dropdown

This means **no navigation is hardcoded in templates**. If you add a new page, you add it to the config data and the route file — the sidebar and header automatically pick it up.

---

## Data Models

**File:** `src/app/core/models/sidebar.models.ts`

There are three interfaces that define the entire navigation tree:

### SidebarConfig (root)

```typescript
interface SidebarConfig {
  role: string;                    // Which role this config is for
  navigation: SidebarNavGroup[];   // The top-level groups
}
```

This is the top-level object returned by the service. It ties a role to its navigation tree.

### SidebarNavGroup (icon rail items)

```typescript
interface SidebarNavGroup {
  key: string;                     // Unique ID — also used for icon lookup
  label: string;                   // Text shown below the icon
  icon?: string;                   // Optional icon override
  route?: string;                  // Direct route (for leaf groups like Dashboard, Payroll)
  children?: SidebarNavItem[];     // Sub-items shown in the submenu panel
}
```

Each group becomes **one icon button** in the icon rail. If it has `children`, clicking it opens the submenu panel. If it has no children but has a `route`, clicking it navigates directly.

### SidebarNavItem (submenu items)

```typescript
interface SidebarNavItem {
  key: string;                     // Unique ID — used for icon lookup
  label: string;                   // Display text
  icon?: string;                   // Optional icon override
  route?: string;                  // Router path
  children?: SidebarNavItem[];     // Supports unlimited nesting
}
```

These are the links inside the submenu panel. They can nest recursively (children of children), though currently the data only goes one level deep.

### Why this structure?

- **Separation of groups vs items**: Groups live in the icon rail, items live in the submenu. Different visual treatment, different interaction patterns.
- **Optional children**: A group without children (like "Dashboard" or "Payroll") is a direct link. A group with children (like "Settings") opens a panel. Same model, flexible behavior.
- **Key-based icon mapping**: Instead of storing icon classes in the backend data, we use the `key` to look up icons on the frontend. This keeps backend data clean and lets the frontend control the icon library.

---

## Mock Data & Role-Based Config

**File:** `src/app/core/data/sidebar-mock-data.ts`

Three configs exist:

| Config | Role | Groups |
|--------|------|--------|
| `ADMIN_SIDEBAR_CONFIG` | admin/owner | Dashboard, Teams, Projects, Reports, Time Tracking, Payroll, Notifications, Settings, Sync |
| `HRM_EMPLOYEE_SIDEBAR_CONFIG` | regular employees | Dashboard, Time Tracking, Projects, Reports, Notifications, Settings |
| `MANAGEMENT_SIDEBAR_CONFIG` | managers | Dashboard, Teams, Projects, Reports, Time Tracking, Notifications, Settings, Sync |

The function `getSidebarConfigByRole(role)` maps a user's role string to the correct config.

**Why mock data?**
The backend endpoint doesn't exist yet. The mock data implements the exact same interfaces, so when the backend is ready, you just replace the service method body — no component changes needed.

---

## Service Layer

**File:** `src/app/core/services/sidebar.service.ts`

```typescript
@Injectable({ providedIn: 'root' })
export class SidebarService {
  getNavigation(): Observable<SidebarConfig> {
    const user = this.authService.getCurrentUser();
    const role = user?.role ?? 'MEMBER';
    return of(getSidebarConfigByRole(role));  // Mock — swap with HTTP later
  }
}
```

**Why a service?**
- Centralizes data fetching so multiple consumers (sidebar, header) use the same source
- Easy to swap mock → HTTP without touching any components
- `providedIn: 'root'` makes it a singleton — data is fetched once and shared

---

## Component Hierarchy

```
DashboardLayout
├── SidebarShell          ← Orchestrator
│   ├── SidebarIconRail   ← The narrow vertical icon strip (72px)
│   └── SidebarSubmenuPanel  ← The expandable panel (220px)
│       └── SidebarNavItem   ← Recursive nav links
└── <main>
    ├── DashboardHeader   ← Top bar with dropdown + search
    └── <router-outlet>   ← Page content
```

### SidebarShell — The Orchestrator

**Files:** `src/app/shared/ui/sidebar-shell/sidebar-shell.ts` + `.html`

This is the brain of the sidebar. It:

1. **Fetches the config** from `SidebarService` on init
2. **Manages state** with Angular signals:
   - `config` — the loaded navigation config
   - `selectedGroupKey` — which icon rail item is active
   - `navGroups` — computed list of groups from config
   - `selectedGroup` — computed active group object
   - `isSubmenuVisible` — computed: true if active group has children
3. **Handles group selection** via `onGroupSelected(key)`:
   - If clicking the already-selected group → deselect (close panel)
   - If group has children → select it (open panel) + navigate to first child
   - If group has no children → navigate to its direct route

**Why signals instead of RxJS?**
Signals are Angular's modern reactivity primitive. They're synchronous, simpler than BehaviorSubject, and work natively with Angular's change detection. `computed()` signals automatically re-derive when their dependencies change — no manual subscription management.

### SidebarIconRail — The Icon Strip

**Files:** `src/app/shared/ui/sidebar-icon-rail/sidebar-icon-rail.ts` + `.html`

A dumb/presentational component. It:
- Receives `groups` and `activeKey` as inputs
- Emits `selected` when an icon is clicked
- Resolves icons via `getSidebarIcon(key)`

**Visual design:**
- Each item is a button with a square icon container (40x40px, `rounded-xl`)
- Active state: orange background (`bg-orange-500`) with white icon
- Inactive state: slate-200 background with slate-600 icon
- Label sits outside/below the icon in `text-slate-900`
- Background is transparent — inherits the shell's translucent overlay

### SidebarSubmenuPanel — The Expandable Panel

**Files:** `src/app/shared/ui/sidebar-submenu-panel/sidebar-submenu-panel.ts` + `.html`

Shows when a group with children is selected. It:
- Receives the active `group` as input
- Has a **search input** that filters items in real-time
- Renders `SidebarNavItem` components for each child
- Filtering is recursive — if a nested child matches, its parent stays visible

### SidebarNavItem — Recursive Nav Links

**Files:** `src/app/shared/ui/sidebar-nav-item/sidebar-nav-item.ts` + `.html`

Handles two cases:
1. **Has children** → renders as a collapsible section with expand/collapse toggle
2. **No children** → renders as a direct `<a>` link with `routerLink` + `routerLinkActive`

**Why recursive?**
The component references itself in its template (`<sidebar-nav-item [item]="child">`). This lets it render unlimited nesting levels without any special logic. Each level gets `depth + 1` for indentation (`padding-left: 12 + depth * 16` px).

---

## Icon System

**File:** `src/app/shared/icons/sidebar-icon-mapper.ts`

The sidebar uses **PrimeIcons** (not Lucide). There's a simple map:

```typescript
const SIDEBAR_ICON_MAP: Record<string, string> = {
  dashboard: 'pi-home',
  teams: 'pi-users',
  settings: 'pi-cog',
  // ... 50+ mappings
};
```

`getSidebarIcon(key)` returns the PrimeIcons class suffix. If no mapping exists, it falls back to `pi-circle`.

**Why a separate mapper instead of storing icons in the data?**
- Backend shouldn't know about frontend icon libraries
- Easy to swap icon libraries (PrimeIcons → Lucide → custom) without changing data
- Single place to update all icon assignments

**Why PrimeIcons for sidebar but Lucide elsewhere?**
The app uses Lucide (`src/app/shared/icons/lucide.config.ts`) for auth pages and general UI. The sidebar was built with PrimeIcons because they're loaded globally via `angular.json` and have good coverage for business/navigation icons. The two systems don't conflict — they serve different parts of the app.

---

## Routing Integration

**File:** `src/app/features/dashboard/dashboard.routes.ts`

The dashboard layout wraps all pages:

```
/dashboard              → DashboardPage (home)
/dashboard/teams/*      → lazy-loads TEAMS_ROUTES
/dashboard/projects/*   → lazy-loads PROJECTS_ROUTES
/dashboard/reports/*    → lazy-loads REPORTS_ROUTES
/dashboard/time-tracking/* → lazy-loads TIME_TRACKING_ROUTES
/dashboard/payroll      → lazy-loads PayrollPage
/dashboard/notifications/* → lazy-loads NOTIFICATIONS_ROUTES
/dashboard/settings/*   → lazy-loads SETTINGS_ROUTES
/dashboard/sync         → lazy-loads SyncPage
```

Each feature area has its own `*.routes.ts` file that defines child routes and lazy-loads page components.

**How sidebar navigation works:**

1. User clicks an icon in the rail → `SidebarShell.onGroupSelected(key)` fires
2. If the group has children, it navigates to the **first child's route** (e.g., clicking "Teams" navigates to `/dashboard/teams/general`)
3. The submenu panel opens showing all children
4. User clicks a specific child → `SidebarNavItem` uses `routerLink` to navigate
5. `routerLinkActive` highlights the active item with blue styling

**Why lazy loading?**
Each feature area is a separate chunk. Users only download the code for pages they visit. This keeps the initial bundle small and speeds up first load.

---

## Header Dropdown

**File:** `src/app/shared/ui/dashboard-header/dashboard-header.ts`

The header reads the **same `SidebarService`** data and flattens it into a searchable list.

**How it works:**

1. On init, it fetches the navigation config (same service, same data)
2. It **flattens** all navigable items into a flat list with `{ key, label, route, groupLabel }`
3. The dropdown shows this flat list with a search input
4. Searching filters by item label or group label
5. Clicking an item:
   - Navigates to the route via `router.navigateByUrl()`
   - Updates the header label to show the current location (e.g., "Teams — General")
   - Closes the dropdown
6. On load, it syncs the label from the current URL so it shows the right state

**Why flatten?**
The nested group/children structure is good for the sidebar's two-panel layout, but awkward for a dropdown. Flattening gives a simple searchable list where each item shows its label + which group it belongs to.

---

## File Map

```
src/app/
├── core/
│   ├── models/
│   │   └── sidebar.models.ts          ← Data interfaces
│   ├── data/
│   │   └── sidebar-mock-data.ts       ← Mock configs per role
│   └── services/
│       └── sidebar.service.ts         ← Data fetching service
├── shared/
│   ├── icons/
│   │   ├── sidebar-icon-mapper.ts     ← Key → PrimeIcon mapping
│   │   └── lucide.config.ts           ← Lucide icons (used elsewhere)
│   └── ui/
│       ├── sidebar-shell/             ← Orchestrator component
│       ├── sidebar-icon-rail/         ← Icon strip component
│       ├── sidebar-submenu-panel/     ← Expandable panel component
│       ├── sidebar-nav-item/          ← Recursive nav link component
│       └── dashboard-header/          ← Top header with dropdown
└── features/
    └── dashboard/
        ├── dashboard.routes.ts        ← Main route config
        ├── dashboard-layout/          ← Layout wrapper (sidebar + main)
        ├── dashboard-page.ts          ← Home page
        ├── teams/                     ← Team feature pages + routes
        ├── projects/                  ← Project feature pages + routes
        ├── reports/                   ← Report feature pages + routes
        ├── time-tracking/             ← Time tracking pages + routes
        ├── payroll/                   ← Payroll page
        ├── notifications/             ← Notification pages + routes
        ├── settings/                  ← Settings pages + routes
        └── sync/                      ← Sync page
```

---

## Key Design Decisions Summary

| Decision | Why |
|----------|-----|
| Data-driven navigation | Add pages by updating config data, not templates |
| Role-based configs | Different users see different nav items |
| Signal-based state | Modern Angular, simpler than RxJS for UI state |
| Recursive nav items | Unlimited nesting with zero extra logic |
| Key-based icon mapping | Decouples backend data from frontend icon library |
| Lazy-loaded routes | Smaller initial bundle, faster first load |
| Shared service for sidebar + header | Single source of truth, no data duplication |
| Flat dropdown in header | Better UX for search than nested structure |
| Translucent sidebar background | Lets the gradient from the layout show through |
