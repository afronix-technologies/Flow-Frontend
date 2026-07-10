import { SelectOption } from '@shared/ui/ui-select/ui-select';

// ─── General Config ──────────────────────────────────────────────────────────

export const COUNTRY_OPTIONS: SelectOption[] = [
  { value: 'NG', label: 'Nigeria' },
  { value: 'GH', label: 'Ghana' },
  { value: 'KE', label: 'Kenya' },
  { value: 'ZA', label: 'South Africa' },
  { value: 'TZ', label: 'Tanzania' },
  { value: 'UG', label: 'Uganda' },
  { value: 'ET', label: 'Ethiopia' },
  { value: 'RW', label: 'Rwanda' },
  { value: 'SN', label: 'Senegal' },
  { value: 'CM', label: 'Cameroon' },
  { value: 'CI', label: "Côte d'Ivoire" },
  { value: 'EG', label: 'Egypt' },
  { value: 'MA', label: 'Morocco' },
  { value: 'GB', label: 'United Kingdom' },
  { value: 'US', label: 'United States' },
  { value: 'CA', label: 'Canada' },
  { value: 'AU', label: 'Australia' },
  { value: 'IN', label: 'India' },
  { value: 'DE', label: 'Germany' },
  { value: 'FR', label: 'France' },
  { value: 'AE', label: 'United Arab Emirates' },
  { value: 'OTHER', label: 'Other' },
];

export const ROLE_OPTIONS: SelectOption[] = [
  { value: 'CEO', label: 'CEO' },
  { value: 'CTO', label: 'CTO' },
  { value: 'HR_MANAGER', label: 'HR Manager' },
  { value: 'ADMIN', label: 'Admin' },
  { value: 'MANAGER', label: 'Manager' },
  { value: 'OTHER', label: 'Other' },
];

export const INDUSTRY_OPTIONS: SelectOption[] = [
  { value: 'technology', label: 'Technology' },
  { value: 'manufacturing', label: 'Manufacturing' },
  { value: 'finance', label: 'Finance' },
  { value: 'healthcare', label: 'Healthcare' },
  { value: 'education', label: 'Education' },
  { value: 'retail', label: 'Retail' },
  { value: 'consulting', label: 'Consulting' },
  { value: 'other', label: 'Other' },
];

export const COMPANY_SIZE_OPTIONS: SelectOption[] = [
  { value: '1-10', label: '1-10' },
  { value: '10-20', label: '10-20' },
  { value: '20-50', label: '20-50' },
  { value: '50-100', label: '50-100' },
  { value: '100-500', label: '100-500' },
  { value: '500+', label: '500+' },
];

// ─── Contact Info ────────────────────────────────────────────────────────────

export const COUNTRY_CODE_OPTIONS: SelectOption[] = [
  { value: '234', label: '234' },
  { value: '1', label: '1' },
  { value: '44', label: '44' },
  { value: '91', label: '91' },
  { value: '27', label: '27' },
  { value: '233', label: '233' },
  { value: '254', label: '254' },
];

// ─── Regional Settings ──────────────────────────────────────────────────────

export const TIMEZONE_OPTIONS: SelectOption[] = [
  { value: 'Africa/Lagos', label: '(GMT +01:00) West Africa Time - Lagos' },
  { value: 'Africa/Accra', label: '(GMT +00:00) Greenwich Mean Time - Accra' },
  { value: 'Africa/Nairobi', label: '(GMT +03:00) East Africa Time - Nairobi' },
  { value: 'America/New_York', label: '(GMT -05:00) Eastern Time - New York' },
  { value: 'America/Los_Angeles', label: '(GMT -08:00) Pacific Time - Los Angeles' },
  { value: 'Europe/London', label: '(GMT +00:00) Greenwich Mean Time - London' },
  { value: 'Asia/Kolkata', label: '(GMT +05:30) India Standard Time - Kolkata' },
];

export const CURRENCY_OPTIONS: SelectOption[] = [
  { value: 'NGN', label: 'NGN - Nigeria Naira (₦)' },
  { value: 'USD', label: 'USD - US Dollar ($)' },
  { value: 'GBP', label: 'GBP - British Pound (£)' },
  { value: 'EUR', label: 'EUR - Euro (€)' },
  { value: 'GHS', label: 'GHS - Ghana Cedi (₵)' },
  { value: 'KES', label: 'KES - Kenyan Shilling (KSh)' },
  { value: 'ZAR', label: 'ZAR - South African Rand (R)' },
];

export const DATE_FORMAT_OPTIONS: SelectOption[] = [
  { value: 'DD/MM/YY', label: 'DD/MM/YY (31/01/2024)' },
  { value: 'MM/DD/YY', label: 'MM/DD/YY (01/31/2024)' },
  { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD (2024-01-31)' },
  { value: 'DD-MM-YYYY', label: 'DD-MM-YYYY (31-01-2024)' },
];

export const LANGUAGE_OPTIONS: SelectOption[] = [
  { value: 'en', label: 'English' },
  { value: 'fr', label: 'French' },
  { value: 'es', label: 'Spanish' },
  { value: 'pt', label: 'Portuguese' },
];

export const DURATION_UNIT_OPTIONS: SelectOption[] = [
  { value: 'Days', label: 'Days' },
  { value: 'Weeks', label: 'Weeks' },
  { value: 'Months', label: 'Months' },
  { value: 'Years', label: 'Years' },
];

// ─── Workspace Config Labels ─────────────────────────────────────────────────

export const WORKSPACE_CONFIG_LABELS: Record<string, string> = {
  'time-tracking':      'Time Tracking',
  'project-management': 'Project Management',
  'workforce':          'Workforce Management',
};
