/**
 * Date Formatting Utilities
 *
 * Centralized date formatting functions to eliminate duplication across pages
 */

/**
 * Format a date string to a localized display format
 * @param dateString - ISO 8601 datetime string
 * @param locale - Locale code (default: 'en-GB')
 * @returns Formatted date string
 */
export function formatDate(dateString: string, locale: string = 'en-GB'): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);
}

/**
 * Format a date string to a short display format (date only)
 * @param dateString - ISO 8601 datetime string
 * @param locale - Locale code (default: 'en-GB')
 * @returns Formatted date string
 */
export function formatDateShort(dateString: string, locale: string = 'en-GB'): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat(locale, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/**
 * Format a date string to time only
 * @param dateString - ISO 8601 datetime string
 * @param locale - Locale code (default: 'en-GB')
 * @returns Formatted time string
 */
export function formatTime(dateString: string, locale: string = 'en-GB'): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat(locale, {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);
}
