import { AbstractControl, FormGroup } from '@angular/forms';

/**
 * Form validation error utilities
 * Helper functions for displaying form validation errors
 */

/**
 * Get error message for a specific form control
 * @param control The form control to check
 * @param fieldName Human-readable field name
 * @returns Error message or null
 */
export function getFormControlError(
  control: AbstractControl | null,
  fieldName: string,
): string | null {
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

  return `${fieldName} is invalid`;
}

/**
 * Check if a form control has an error and is touched
 * @param control The form control to check
 * @returns True if control has error and is touched
 */
export function hasFormControlError(control: AbstractControl | null): boolean {
  return !!(control && control.invalid && control.touched);
}

/**
 * Get all errors from a form group
 * @param form The form group to check
 * @param fieldLabels Map of field names to human-readable labels
 * @returns Array of error messages
 */
export function getAllFormErrors(form: FormGroup, fieldLabels: Record<string, string>): string[] {
  const errors: string[] = [];

  for (const [fieldName, label] of Object.entries(fieldLabels)) {
    const control = form.get(fieldName);
    const error = getFormControlError(control, label);
    if (error) {
      errors.push(error);
    }
  }

  // Check form-level errors
  if (form.errors) {
    if (form.errors['passwordMismatch']) {
      errors.push('Passwords do not match');
    }
  }

  return errors;
}

/**
 * Mark all controls in a form as touched
 * Useful for showing validation errors on submit
 * @param form The form group
 */
export function markFormAsTouched(form: FormGroup): void {
  Object.keys(form.controls).forEach((key) => {
    const control = form.get(key);
    control?.markAsTouched();

    if (control instanceof FormGroup) {
      markFormAsTouched(control);
    }
  });
}
