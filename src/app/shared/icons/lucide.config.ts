// Centralized Lucide icons configuration for tree-shaking
// Import only the icons used across the application

import {
  // Auth & Security
  Eye,
  EyeOff,
  Mail,
  Lock,
  ShieldCheck,
  Check,
  X,
  Loader2,

  // UI Elements
  Info,
  AlertCircle,
  Plus,
  RefreshCw,
  Headset,

  // Business Icons
  Building2,
  Users,
  Briefcase,
  FileText,
  Monitor,
  Lamp,
  Timer,

  // Arrows & Navigation
  ArrowRight,
  ChevronDown,
  ChevronRight,

  // Settings & Actions
  Pencil,
  Download,

  // Sidebar Navigation Icons
  LayoutDashboard,
  FolderKanban,
  FileBarChart,
  Clock,
  BarChart3,
  Bell,
  Settings,
  RefreshCcw,
  Search,
  Home,
  Shield,
  Puzzle,
  Clipboard,
  Calendar,
  UserPlus,
  TrendingUp,
  GraduationCap,
  CheckCircle,
  Megaphone,
  ListTodo,
  MessageSquare,
  Circle,

  // Lucide Angular Module
  LucideAngularModule,
  LucideIconData,
} from 'lucide-angular';

/**
 * All icons used in the application
 * Add new icons here when needed
 */
export const APP_ICONS: Record<string, LucideIconData> = {
  // Auth & Security
  eye: Eye,
  'eye-off': EyeOff,
  mail: Mail,
  lock: Lock,
  'shield-check': ShieldCheck,
  check: Check,
  x: X,
  'loader-2': Loader2,

  // UI
  info: Info,
  'alert-circle': AlertCircle,
  plus: Plus,
  'refresh-cw': RefreshCw,
  headset: Headset,

  // Business
  'building-2': Building2,
  users: Users,
  briefcase: Briefcase,
  'file-text': FileText,
  monitor: Monitor,
  lamp: Lamp,
  timer: Timer,

  // Navigation
  'arrow-right': ArrowRight,
  'chevron-down': ChevronDown,
  'chevron-right': ChevronRight,

  // Settings & Actions
  pencil: Pencil,
  download: Download,

  // Sidebar Navigation
  'layout-dashboard': LayoutDashboard,
  'folder-kanban': FolderKanban,
  'file-bar-chart': FileBarChart,
  clock: Clock,
  'bar-chart-3': BarChart3,
  bell: Bell,
  settings: Settings,
  'refresh-ccw': RefreshCcw,
  search: Search,
  home: Home,
  shield: Shield,
  puzzle: Puzzle,
  clipboard: Clipboard,
  calendar: Calendar,
  'user-plus': UserPlus,
  'trending-up': TrendingUp,
  'graduation-cap': GraduationCap,
  'check-circle': CheckCircle,
  megaphone: Megaphone,
  'list-todo': ListTodo,
  'message-square': MessageSquare,
  circle: Circle,
};

/**
 * Provider function for Lucide icons
 * Use this in route providers or app config
 *
 * @example
 * ```typescript
 * // In routes
 * {
 *   path: 'login',
 *   component: LoginPage,
 *   providers: [provideLucideIcons()]
 * }
 * ```
 */
export function provideLucideIcons() {
  return LucideAngularModule.pick(APP_ICONS);
}
