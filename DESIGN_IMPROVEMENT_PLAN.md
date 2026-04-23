# Wazi Time Tracking - Design System Alignment Plan

## Executive Summary
Align project management pages with the existing time-tracking design system to create a cohesive, professional application experience.

---

## Current State Analysis

### ✅ Existing (Time-Tracking Design)
- **Design System**: Clean, minimal, professional
- **Color Palette**: Dark sidebar (#1a1a2e) + Light content area (#ffffff)
- **Accent Color**: Blue (#2563eb)
- **Status Colors**: Green (success), Orange (warning), Red (danger)
- **Components**: Simple cards, badges, metric displays
- **Typography**: Clean hierarchy with bold headings
- **Spacing**: Generous padding, rounded corners (8-12px)
- **Icons**: Simple, minimal (lucide icons)

### ❌ Current Project Pages (Misaligned)
- **Color Scheme**: Slate, emerald, amber, rose (different palette)
- **Component Style**: Custom UI components (ui-button, ui-input, ui-select)
- **Styling**: Heavy Tailwind with complex gradients
- **Feel**: "AI-generated" / over-engineered
- **Inconsistency**: Doesn't match Figma time-tracking design

---

## Phase 1: Design Specification (Figma)

### 1.1 Projects Overview Page
**Purpose**: Dashboard view of all projects with key metrics

**Layout**:
- Dark sidebar (280px) + Light content (1160px)
- Header with title "Projects Overview"
- **Stats Section**: 4 metric cards
  - Total Projects
  - On Track
  - At Risk  
  - Completed
- **Projects List**: Scrollable table/list view with:
  - Project name
  - Client name
  - Status badge (On Track/At Risk/Critical)
  - Progress indicator (optional)
  - View details link

**Key Elements**:
- Header: 32px bold, dark text
- Stat labels: 11px, light gray
- Stat values: 28px bold, dark text
- Cards: Light gray background (#f9fafb), border, 12px radius
- Status badges: Color-coded with white text
- List items: Hover effect, clean row design

---

### 1.2 Project Details Page
**Purpose**: Deep dive into a single project's information

**Layout**:
- Same sidebar + content structure
- Header with back button + title
- **Hero Section**: Project metadata grid
  - Client
  - Timeline
  - Budget
  - Team size
- **Metrics Cards** (3 columns):
  - Completion %
  - Tasks Done
  - Health Status
- **Additional Sections** (expandable):
  - Team members
  - Timeline/Milestones
  - Budget breakdown
  - Activity log

**Key Elements**:
- Title: 28px bold
- Metadata cards: Light background, organized grid
- Large metric values: 32px bold
- Color-coded status indicators
- Consistent spacing and typography

---

### 1.3 Create Project Page
**Purpose**: Multi-step form to create new projects

**Layout**:
- Sidebar + content
- Title: "Create New Project"
- **Step-by-step form** (3 steps):
  1. **Basic Info**: Project code, name, description
  2. **Work Details**: Timeline, budget, category
  3. **Access**: Client name, visibility settings
- **Progress indicator**: Visual step tracker
- **Action buttons**: Back, Cancel, Continue/Create

**Key Elements**:
- Form fields: White input boxes with subtle borders
- Labels: 12px, dark text
- Helper text: Light gray
- Buttons: Blue primary, gray outline secondary
- Smooth transitions between steps
- Validation states (error, success)

---

### 1.4 Task Management Page
**Purpose**: View and manage tasks within projects

**Layout**:
- Sidebar + content
- Header with filters
- **Task List**: Organized by status/priority
- **Columns**: 
  - Task name
  - Assigned to
  - Status
  - Priority
  - Due date
- **View Options**: List, Kanban, Calendar views

**Key Elements**:
- Consistent with other pages
- Color-coded task priorities
- Status badges
- Quick action buttons
- Filter/search functionality

---

## Phase 2: Code Implementation

### 2.1 Color System Standardization
**Current Issue**: Tailwind colors don't match Figma

**Solution**:
```
Primary Palette:
- Dark Background: #1a1a2e
- Light Background: #ffffff
- Accent Blue: #2563eb
- Light Gray: #f9fafb
- Medium Gray: #e5e7eb
- Text Dark: #1f2937
- Text Light: #6b7280

Status Colors:
- Success (On Track): #10b981
- Warning (At Risk): #f59e0b
- Danger (Critical): #ef4444
```

**Update Tailwind Config**:
- Define custom color palette
- Create utility classes for consistent spacing
- Update component styles

### 2.2 Component Structure Cleanup

**Current Components to Update**:
- `overview-page`: Refactor Tailwind classes to match palette
- `create-page`: Simplify form styling
- `project-details-page`: Align color scheme
- `task-management-page`: Match design system

**Approach**:
- Keep existing custom UI components (ui-button, ui-input, etc.)
- Update their styling to use new color palette
- Remove unnecessary complexity
- Ensure consistent spacing (8px, 12px, 16px, 20px, 24px base units)

### 2.3 Sidebar Component
**Create/Update Sidebar**:
- Dark background (#1a1a2e)
- Brand/logo section at top
- Navigation items
- Reusable across all pages

### 2.4 Typography System
**Standardize**:
- Heading sizes: 28px (main), 16px (section), 14px (subheading)
- Body text: 14px (default), 12px (small)
- Font weights: 400 (regular), 600 (semibold), 700 (bold)
- Line heights: 1.5-1.6

---

## Phase 3: Verification & Testing

### 3.1 Visual Comparison
- Compare each code page with Figma design
- Check colors, spacing, typography
- Verify responsive behavior
- Test dark sidebar + light content contrast

### 3.2 Component Consistency
- Ensure all buttons, cards, badges use same style
- Verify spacing consistency
- Check icon usage and sizing
- Test state variations (hover, active, disabled)

### 3.3 Cross-page Testing
- Navigation between pages works smoothly
- Sidebar persists across all pages
- Colors remain consistent
- Spacing is uniform

---

## Implementation Order

1. ✅ **Design Specification** (This document + Figma mockups)
2. 📝 **Color System Update** (Update Tailwind config + custom styles)
3. 📝 **Sidebar Component** (Create/update reusable sidebar)
4. 📝 **Overview Page** (Apply new design system)
5. 📝 **Project Details** (Apply new design system)
6. 📝 **Create Project** (Apply new design system)
7. 📝 **Task Management** (Apply new design system)
8. 🔍 **Testing & Refinement** (Visual comparison, adjustments)
9. 📖 **Documentation** (Update design docs if needed)

---

## Key Design Principles

1. **Consistency**: Same colors, spacing, typography across all pages
2. **Simplicity**: No unnecessary complexity or gradients
3. **Clarity**: Clear information hierarchy with proper spacing
4. **Accessibility**: Sufficient contrast, readable text
5. **Reusability**: Components that work across multiple contexts

---

## Success Criteria

- ✅ All pages match Figma time-tracking design system
- ✅ Consistent color palette throughout
- ✅ Professional, clean appearance (not "AI-generated" looking)
- ✅ Code is maintainable and well-organized
- ✅ Responsive design works on all screen sizes
- ✅ No visual inconsistencies between pages

---

## Timeline Estimate

- **Phase 1 (Design Spec)**: Complete ✅
- **Phase 2 (Code)**: 2-3 hours
- **Phase 3 (Testing)**: 1 hour

**Total**: ~3-4 hours for full alignment

---

## Notes

- This plan focuses on **visual alignment** with the existing design system
- **Code architecture** remains largely the same (keeps existing services, routes, etc.)
- **Figma designs** will serve as reference for implementation
- **Component library** (ui-button, ui-input, etc.) will be enhanced, not replaced
