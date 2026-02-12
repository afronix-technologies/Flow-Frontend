import { FormControl, FormGroup, Validators } from '@angular/forms';
import {
  getFormControlError,
  getAllFormErrors,
  markFormAsTouched,
  hasFormControlError,
} from './form-errors.util';
import { describe, it, expect } from 'vitest';

describe('FormErrorsUtil', () => {
  describe('getFormControlError', () => {
    it('should return null if control is invalid but untouched', () => {
      const control = new FormControl('', Validators.required);
      expect(getFormControlError(control, 'Field')).toBeNull();
    });

    it('should return required error', () => {
      const control = new FormControl('', Validators.required);
      control.markAsTouched();
      expect(getFormControlError(control, 'Name')).toBe('Name is required');
    });

    it('should return email error', () => {
      const control = new FormControl('invalid', Validators.email);
      control.markAsTouched();
      expect(getFormControlError(control, 'Email')).toBe('Please enter a valid email address');
    });
  });

  describe('hasFormControlError', () => {
    it('should return false if control is valid', () => {
      const control = new FormControl('valid');
      expect(hasFormControlError(control)).toBe(false);
    });

    it('should return false if control is invalid but untouched', () => {
      const control = new FormControl('', Validators.required);
      expect(hasFormControlError(control)).toBe(false);
    });

    it('should return true if control is invalid and touched', () => {
      const control = new FormControl('', Validators.required);
      control.markAsTouched();
      expect(hasFormControlError(control)).toBe(true);
    });
  });

  describe('getAllFormErrors', () => {
    it('should return array of errors for invalid fields', () => {
      const form = new FormGroup({
        name: new FormControl('', Validators.required),
        email: new FormControl('invalid', Validators.email),
        validField: new FormControl('valid'),
      });

      markFormAsTouched(form);

      const errors = getAllFormErrors(form, {
        name: 'Name',
        email: 'Email',
        validField: 'Valid Field',
      });

      expect(errors).toContain('Name is required');
      expect(errors).toContain('Please enter a valid email address');
      expect(errors).not.toContain('Valid Field is invalid');
      expect(errors.length).toBe(2);
    });

    it('should include form-level errors like passwordMismatch', () => {
      const form = new FormGroup({});
      form.setErrors({ passwordMismatch: true });

      const errors = getAllFormErrors(form, {});
      expect(errors).toContain('Passwords do not match');
    });
  });

  describe('markFormAsTouched', () => {
    it('should mark all controls as touched recursively', () => {
      const form = new FormGroup({
        one: new FormControl(''),
        nested: new FormGroup({
          two: new FormControl(''),
        }),
      });

      markFormAsTouched(form);

      expect(form.get('one')?.touched).toBe(true);
      expect(form.get('nested.two')?.touched).toBe(true);
    });
  });
});
