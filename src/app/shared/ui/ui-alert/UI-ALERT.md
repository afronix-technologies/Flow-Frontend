# UI Alert Component

A flexible, reusable alert/banner component with multiple types and sizes for displaying messages, warnings, and important notices.

## Features

- **5 Alert Types**: info, success, warning, error, danger
- **2 Sizes**: default, compact
- **Customizable**: icon, badge, title, description, action button
- **Responsive**: Adapts layout on mobile devices
- **Consistent**: Follows design system gradients and colors

## Usage

### Basic Usage

```html
<ui-alert 
  type="info"
  title="Information"
  description="This is an informational message">
</ui-alert>
```

### With Badge and Icon

```html
<ui-alert 
  type="success"
  badge="Success"
  icon="pi-check-circle"
  title="Operation Successful"
  description="Your changes have been saved successfully">
</ui-alert>
```

### With Action Button

```html
<ui-alert 
  type="warning"
  badge="Alert"
  icon="pi-exclamation-circle"
  title="Update Required"
  description="Please review the new terms and conditions"
  actionLabel="Review Now"
  actionIcon="pi-arrow-right"
  (actionClicked)="onReviewClick()">
</ui-alert>
```

### Compact Size

```html
<ui-alert 
  type="info"
  size="compact"
  icon="pi-info-circle"
  title="Note"
  description="This is a compact alert">
</ui-alert>
```

### Danger/Critical Alert (like Data Deletion)

```html
<ui-alert 
  type="danger"
  size="default"
  badge="Danger Zone"
  icon="pi-exclamation-triangle"
  title="Delete All Data"
  description="Permanently delete all your personal data. This action is irreversible."
  actionLabel="Delete Data"
  actionIcon="pi-trash"
  (actionClicked)="requestDataDeletion()">
</ui-alert>
```

## Input Properties

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `type` | `'info' \| 'success' \| 'warning' \| 'error' \| 'danger'` | `'info'` | Alert type determines color scheme |
| `size` | `'default' \| 'compact'` | `'default'` | Spacing and text size |
| `title` | `string` | - | Main heading text |
| `description` | `string` | - | Body text |
| `icon` | `string` | - | PrimeIcons icon class (e.g., `'pi-check-circle'`) |
| `badge` | `string` | - | Optional badge label above title |
| `actionLabel` | `string` | - | Button text (shows button if provided) |
| `actionIcon` | `string` | - | Button icon class |

## Events

| Event | Payload | Description |
|-------|---------|-------------|
| `actionClicked` | `void` | Emitted when action button is clicked |

## Color Schemes

### Info (Blue)
```
type="info"
Background: from-blue-900 to-blue-800
Text: white with blue-200 accents
```

### Success (Green)
```
type="success"
Background: from-emerald-900 to-emerald-800
Text: white with emerald-200 accents
```

### Warning (Amber)
```
type="warning"
Background: from-amber-900 to-amber-800
Text: white with amber-200 accents
```

### Error (Orange)
```
type="error"
Background: from-orange-900 to-orange-800
Text: white with orange-200 accents
```

### Danger (Red)
```
type="danger"
Background: from-rose-900 to-rose-800
Text: white with rose-200 accents
```

## Examples

### Configuration Update Alert (General Settings)

```html
<ui-alert 
  type="info"
  size="default"
  badge="Current Configuration"
  title="Balanced Mode"
  description="Your organization is currently running on a balanced workforce model. This optimizes for both employee flexibility and maximum operational productivity."
  actionLabel="Change Configuration"
  (actionClicked)="openConfigModal()">
</ui-alert>
```

### Error Alert

```html
<ui-alert 
  type="error"
  badge="Error"
  icon="pi-exclamation-circle"
  title="Something Went Wrong"
  description="Failed to save your changes. Please try again."
  actionLabel="Retry"
  actionIcon="pi-refresh"
  (actionClicked)="retry()">
</ui-alert>
```

### Data Export Status

```html
<ui-alert 
  type="success"
  badge="Ready"
  icon="pi-check-circle"
  title="Export Ready"
  description="Your data export is ready to download. The file will expire in 24 hours."
  actionLabel="Download"
  actionIcon="pi-download"
  (actionClicked)="downloadExport()">
</ui-alert>
```

### Compact Notification

```html
<ui-alert 
  type="warning"
  size="compact"
  icon="pi-exclamation-triangle"
  title="Unsaved Changes"
  description="You have unsaved changes. They will be lost if you leave this page.">
</ui-alert>
```

## Responsive Behavior

- **Desktop**: Horizontal layout with icon, content, and action button side by side
- **Mobile**: Stacked layout with items positioned vertically

## Import in Component

```typescript
import { UiAlert } from '@shared/ui/ui-alert/ui-alert';

@Component({
  selector: 'app-my-component',
  imports: [UiAlert],
  // ...
})
export class MyComponent {}
```

## Styling Notes

- Uses Tailwind CSS classes for responsive design
- Gradient backgrounds created with `bg-linear-to-r` utility
- Icons from PrimeIcons library
- Action button uses `ui-button` component with secondary variant

## Accessibility

- Semantic HTML structure
- Proper color contrast ratios (WCAG AA compliant)
- Icon and text combinations for clarity
- Keyboard accessible action buttons
