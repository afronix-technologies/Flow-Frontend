import { TestBed } from '@angular/core/testing';
import { HttpErrorResponse } from '@angular/common/http';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ErrorHandlerService } from './error-handler.service';
import { ToastService } from '@shared/ui/ui-toast/toast';
import { describe, it, expect, beforeEach, vi } from 'vitest';

describe('ErrorHandlerService', () => {
  let service: ErrorHandlerService;
  // Use a simpler spy object
  let toastServiceSpy: { error: any; success: any; info: any; warning: any };

  beforeEach(() => {
    toastServiceSpy = {
      error: vi.fn(),
      success: vi.fn(),
      info: vi.fn(),
      warning: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [ErrorHandlerService, { provide: ToastService, useValue: toastServiceSpy }],
    });

    service = TestBed.inject(ErrorHandlerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('handleHttpError', () => {
    it('should parse error and call toastService.error', () => {
      // Create error with status 404
      const error = new HttpErrorResponse({
        error: 'Not Found',
        status: 404,
        statusText: 'Not Found',
      });

      // Spy on console.error to avoid cluttering test output
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      service.handleHttpError(error);

      // Verify toast service call
      expect(toastServiceSpy.error).toHaveBeenCalledWith('The requested resource was not found.');

      // Verify console log happened
      expect(consoleSpy).toHaveBeenCalled();

      consoleSpy.mockRestore();
    });

    it('should use provided fallback message if parsing fails/returns generic', () => {
      // Create error with generic 400
      const error = new HttpErrorResponse({
        error: {},
        status: 400,
        statusText: 'Bad Request',
      });

      // Spy on console.error
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      service.handleHttpError(error, 'Custom Fallback');

      // It should prefer the parsed message if available, unless it's generic?
      // Let's check logic: parseHttpError returns errorMessage || fallbackMessage.
      // error.error.message is undefined here.
      expect(toastServiceSpy.error).toHaveBeenCalledWith('Custom Fallback');

      consoleSpy.mockRestore();
    });
  });

  describe('parseHttpError', () => {
    it('should handle network error (status 0)', () => {
      const error = new HttpErrorResponse({ status: 0 });
      expect(service.parseHttpError(error)).toBe('Network error. Please check your connection.');
    });

    it('should handle 401 Unauthorized', () => {
      const error = new HttpErrorResponse({ status: 401 });
      expect(service.parseHttpError(error)).toBe('Authentication failed. Please log in again.');
    });

    it('should handle 403 Forbidden', () => {
      const error = new HttpErrorResponse({ status: 403 });
      expect(service.parseHttpError(error)).toBe(
        'You do not have permission to perform this action.',
      );
    });

    it('should handle 404 Not Found', () => {
      const error = new HttpErrorResponse({ status: 404 });
      expect(service.parseHttpError(error)).toBe('The requested resource was not found.');
    });

    it('should handle 500 Server Error', () => {
      const error = new HttpErrorResponse({ status: 500 });
      expect(service.parseHttpError(error)).toBe('Server error. Please try again later.');
    });

    it('should handle backend error message object', () => {
      const error = new HttpErrorResponse({
        status: 400,
        error: { message: 'Backend validation failed' },
      });
      expect(service.parseHttpError(error)).toBe('Backend validation failed');
    });

    it('should handle array of error messages', () => {
      const error = new HttpErrorResponse({
        status: 400,
        error: { message: ['Error 1', 'Error 2'] },
      });
      expect(service.parseHttpError(error)).toBe('Error 1\nError 2');
    });

    it('should use default fallback if no suitable message found', () => {
      const error = new HttpErrorResponse({ status: 418 }); // Teapot
      expect(service.parseHttpError(error)).toBe('An error occurred. Please try again.');
    });
  });

  describe('getValidationError', () => {
    it('should return null if control is valid or untouched', () => {
      const control = new FormControl('');
      // Untouched
      expect(service.getValidationError(control, 'Field')).toBeNull();
    });

    it('should return required error', () => {
      const control = new FormControl('', Validators.required);
      control.markAsTouched();
      // Force update validity
      control.updateValueAndValidity();
      expect(service.getValidationError(control, 'Name')).toBe('Name is required');
    });

    it('should return email error', () => {
      const control = new FormControl('invalid-email', Validators.email);
      control.markAsTouched();
      expect(service.getValidationError(control, 'Email')).toBe(
        'Please enter a valid email address',
      );
    });

    it('should return minlength error', () => {
      const control = new FormControl('ab', Validators.minLength(3));
      control.markAsTouched();
      // Angular error object: { minlength: { requiredLength: 3, actualLength: 2 } }
      expect(service.getValidationError(control, 'Password')).toBe(
        'Password must be at least 3 characters',
      );
    });

    it('should return maxlength error', () => {
      const control = new FormControl('abcd', Validators.maxLength(3));
      control.markAsTouched();
      expect(service.getValidationError(control, 'Code')).toBe('Code must not exceed 3 characters');
    });

    it('should handle passwordMismatch error', () => {
      const control = new FormControl('');
      control.setErrors({ passwordMismatch: true });
      control.markAsTouched();

      // Note: Fieldname is ignored for this specific error in service logic
      expect(service.getValidationError(control, 'Confirm Password')).toBe(
        'Passwords do not match',
      );
    });
  });
});
