import { Injectable, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { AbstractControl, FormGroup } from '@angular/forms';
import { ToastService } from '@shared/ui/ui-toast/toast';

/**
 * Centralized error handling service
 * Provides consistent error parsing, messaging, and logging
 */
@Injectable({
  providedIn: 'root',
})
export class ErrorHandlerService {
  private toastService = inject(ToastService);

  /**
   * Handle HTTP errors with consistent messaging
   * @param error The HTTP error response
   * @param fallbackMessage Optional fallback message if error parsing fails
   */
  handleHttpError(error: HttpErrorResponse, fallbackMessage?: string): void {
    const message = this.parseHttpError(error, fallbackMessage);
    this.toastService.error(message);
    this.logError(error);
  }

  /**
   * Parse HTTP error response into user-friendly message
   * @param error The HTTP error response
   * @param fallbackMessage Optional fallback message
   * @returns User-friendly error message
   */
  parseHttpError(
    error: HttpErrorResponse,
    fallbackMessage = 'An error occurred. Please try again.',
  ): string {
    // Handle network errors
    if (error.status === 0) {
      return 'Network error. Please check your connection.';
    }

    // Handle authentication errors
    if (error.status === 401) {
      return error.error?.message;
    }

    // Handle authorization errors
    if (error.status === 403) {
      return 'You do not have permission to perform this action.';
    }

    // Handle not found errors
    if (error.status === 404) {
      return 'The requested resource was not found.';
    }

    // Handle server errors
    if (error.status >= 500) {
      return 'Server error. Please try again later.';
    }

    // Parse error message from response
    const errorMessage = error.error?.message;

    // Handle array of messages
    if (Array.isArray(errorMessage)) {
      return errorMessage.join('\n');
    }

    // Return parsed message or fallback
    return errorMessage || fallbackMessage;
  }

  /**
   * Get validation error message for a form control
   * @param control The form control to check
   * @param fieldName Human-readable field name
   * @returns Error message or null if no error
   */
  getValidationError(control: AbstractControl | null, fieldName: string): string | null {
    if (!control || !control.errors || !control.touched) {
      return null;
    }

    const errors = control.errors;

    if (errors['required']) {
      return `${fieldName} is required`;
    }

    if (errors['email']) {
      return 'Please enter a valid email address';
    }

    if (errors['minlength']) {
      const minLength = errors['minlength'].requiredLength;
      return `${fieldName} must be at least ${minLength} characters`;
    }

    if (errors['maxlength']) {
      const maxLength = errors['maxlength'].requiredLength;
      return `${fieldName} must not exceed ${maxLength} characters`;
    }

    if (errors['pattern']) {
      return `${fieldName} format is invalid`;
    }

    if (errors['requirements']) {
      return `${fieldName} must meet all requirements`;
    }

    if (errors['passwordMismatch']) {
      return 'Passwords do not match';
    }

    return `${fieldName} is invalid`;
  }

  /**
   * Show validation error for a form control
   * @param control The form control to check
   * @param fieldName Human-readable field name
   */
  showValidationError(control: AbstractControl | null, fieldName: string): void {
    const error = this.getValidationError(control, fieldName);
    if (error) {
      this.toastService.error(error);
    }
  }

  /**
   * Show first validation error in a form
   * @param form The form group to check
   * @param fieldLabels Map of field names to human-readable labels
   */
  showFirstFormError(form: FormGroup, fieldLabels: Record<string, string>): void {
    for (const [fieldName, label] of Object.entries(fieldLabels)) {
      const control = form.get(fieldName);
      if (control && control.invalid && control.touched) {
        this.showValidationError(control, label);
        return;
      }
    }

    // Check form-level errors
    if (form.errors) {
      if (form.errors['passwordMismatch']) {
        this.toastService.error('Passwords do not match');
        return;
      }
    }

    // Generic fallback
    this.toastService.error('Please fix the errors in the form');
  }

  /**
   * Log error to console (can be extended to send to logging service)
   * @param error The error to log
   * @param context Optional context information
   */
  private logError(error: Error | HttpErrorResponse, context?: string): void {
    const timestamp = new Date().toISOString();
    const prefix = context ? `[${context}]` : '';

    console.error(`${prefix} Error at ${timestamp}:`, error);

    // TODO: Send to logging service (e.g., Sentry, LogRocket)
    // this.loggingService.logError(error, context);
  }
}
