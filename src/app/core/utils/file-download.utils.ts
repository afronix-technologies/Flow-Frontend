/**
 * File Download Utilities
 *
 * Centralized file download functionality to eliminate duplication
 */

/**
 * Download a blob as a file to the user's computer
 * @param blob - The Blob object to download
 * @param filename - The filename to save as
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = window.URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(anchor);
}

/**
 * Download text content as a file
 * @param content - The text content to download
 * @param filename - The filename to save as
 * @param mimeType - MIME type (default: 'text/plain')
 */
export function downloadText(content: string, filename: string, mimeType: string = 'text/plain'): void {
  const blob = new Blob([content], { type: mimeType });
  downloadBlob(blob, filename);
}

/**
 * Download JSON content as a file
 * @param data - The data object to serialize and download
 * @param filename - The filename to save as
 */
export function downloadJSON(data: any, filename: string): void {
  const json = JSON.stringify(data, null, 2);
  downloadText(json, filename, 'application/json');
}

/**
 * Download CSV content as a file
 * @param csv - The CSV content string
 * @param filename - The filename to save as
 */
export function downloadCSV(csv: string, filename: string): void {
  downloadText(csv, filename, 'text/csv;charset=utf-8;');
}
