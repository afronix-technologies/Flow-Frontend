import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateAccountPage } from './create-account-page';
import { AuthService } from '@core/services/auth.service';
import { ErrorHandlerService } from '@core/services/error-handler.service';
import { ToastService } from '@shared/ui/ui-toast/toast';
import { Router } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { of, throwError } from 'rxjs';
import { RegisterDto } from '@core/models/auth.models';
import { LucideAngularModule, Check, X, Eye, EyeOff, Info } from 'lucide-angular';
import { ActivatedRoute } from '@angular/router';
import { vi } from 'vitest';

function createSpyObj(baseName: string, methodNames: string[]): any {
  const obj: any = {};
  for (const method of methodNames) {
    obj[method] = vi.fn();
  }
  return obj;
}

describe('CreateAccountPage', () => {
  let component: CreateAccountPage;
  let fixture: ComponentFixture<CreateAccountPage>;
  let authServiceSpy: any;
  let errorHandlerSpy: any;
  let toastServiceSpy: any;
  let routerSpy: any;
  let titleSpy: any;
  let metaSpy: any;

  beforeEach(async () => {
    authServiceSpy = createSpyObj('AuthService', ['register', 'googleLogin', 'microsoftLogin']);
    errorHandlerSpy = createSpyObj('ErrorHandlerService', ['handleHttpError']);
    toastServiceSpy = createSpyObj('ToastService', ['success', 'error', 'info']);
    routerSpy = createSpyObj('Router', ['navigate']);
    titleSpy = createSpyObj('Title', ['setTitle']);
    metaSpy = createSpyObj('Meta', ['updateTag']);

    await TestBed.configureTestingModule({
      imports: [
        CreateAccountPage,
        LucideAngularModule.pick({ Check, X, Eye, EyeOff, Info }),
      ],
      providers: [
        { provide: AuthService, useValue: authServiceSpy },
        { provide: ErrorHandlerService, useValue: errorHandlerSpy },
        { provide: ToastService, useValue: toastServiceSpy },
        { provide: Router, useValue: routerSpy },
        { provide: Title, useValue: titleSpy },
        { provide: Meta, useValue: metaSpy },
        { provide: ActivatedRoute, useValue: {} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CreateAccountPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function fillStep1(overrides: Partial<{ firstName: string; lastName: string; email: string; companyName: string }> = {}) {
    component.form.patchValue({
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      companyName: 'Acme Inc',
      ...overrides,
    });
  }

  function fillStep2(overrides: Partial<{ password: string; confirmPassword: string }> = {}) {
    component.form.patchValue({
      password: 'Password123!',
      confirmPassword: 'Password123!',
      ...overrides,
    });
  }

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(titleSpy.setTitle).toHaveBeenCalled();
    expect(metaSpy.updateTag).toHaveBeenCalled();
  });

  describe('Step 1: Account Information', () => {
    it('should initialize on step 1 with an empty form', () => {
      expect(component.currentStep()).toBe(1);
      expect(component.form.value).toEqual({
        firstName: '',
        lastName: '',
        email: '',
        companyName: '',
        password: '',
        confirmPassword: '',
      });
    });

    it('should validate step 1 correctly', () => {
      expect(component.isStep1Valid()).toBe(false);

      fillStep1();

      expect(component.isStep1Valid()).toBe(true);
    });

    it('should show errors when clicking continue with invalid data', () => {
      component.nextStep();
      expect(toastServiceSpy.error).toHaveBeenCalled();
    });

    it('should mark step 1 fields as touched when validation fails', () => {
      component.nextStep();
      expect(component.form.get('firstName')?.touched).toBe(true);
      expect(component.form.get('companyName')?.touched).toBe(true);
    });

    it('should navigate to step 2 when data is valid', () => {
      fillStep1();

      component.nextStep();

      expect(component.currentStep()).toBe(2);
    });
  });

  describe('Step 2: Password', () => {
    beforeEach(() => {
      fillStep1();
      component.currentStep.set(2);
    });

    it('should classify password strength', () => {
      component.form.patchValue({ password: 'weak' });
      expect(component.passwordStrength()).toBe('weak');

      component.form.patchValue({ password: 'StrongP@ssw0rd' });
      expect(component.passwordStrength()).toBe('strong');
    });

    it('should compute individual password requirements', () => {
      component.form.patchValue({ password: 'StrongP@ssw0rd' });
      const reqs = component.passwordRequirements();
      expect(reqs.minLength).toBe(true);
      expect(reqs.hasUppercase).toBe(true);
      expect(reqs.hasLowercase).toBe(true);
      expect(reqs.hasNumber).toBe(true);
      expect(reqs.hasSpecial).toBe(true);
    });

    it('should flag a password/confirmation mismatch as invalid', () => {
      fillStep2({ password: 'Password123!', confirmPassword: 'Password1234' });
      expect(component.isStep2Valid()).toBe(false);
    });

    it('should succeed step 2 validation with a matching, valid password', () => {
      fillStep2();
      expect(component.isStep2Valid()).toBe(true);
    });

    it('should advance to step 3 (submit) once both steps are valid', () => {
      fillStep2();
      component.nextStep();
      expect(component.currentStep()).toBe(3);
    });
  });

  describe('Navigation', () => {
    it('should move back a step with previousStep', () => {
      component.currentStep.set(2);
      component.previousStep();
      expect(component.currentStep()).toBe(1);
    });

    it('should not go below step 1', () => {
      component.currentStep.set(1);
      component.previousStep();
      expect(component.currentStep()).toBe(1);
    });

    it('should navigate to /auth/welcome via goBack when on step 1', () => {
      component.currentStep.set(1);
      component.goBack();
      expect(routerSpy.navigate).toHaveBeenCalledWith(['/auth/welcome']);
    });

    it('should go to the previous step via goBack when past step 1', () => {
      component.currentStep.set(2);
      component.goBack();
      expect(component.currentStep()).toBe(1);
    });

    it('should allow goToStep to a previous or current step', () => {
      component.currentStep.set(3);
      component.goToStep(2);
      expect(component.currentStep()).toBe(2);
    });

    it('should not allow goToStep to move forward', () => {
      component.currentStep.set(1);
      component.goToStep(3);
      expect(component.currentStep()).toBe(1);
    });
  });

  describe('Submission', () => {
    beforeEach(() => {
      fillStep1();
      fillStep2();
      component.currentStep.set(3);
    });

    it('should call register with the derived slug on submit', () => {
      authServiceSpy.register.mockReturnValue(of({ description: 'Success' }));

      component.onSubmit();

      expect(authServiceSpy.register).toHaveBeenCalledWith({
        firstName: 'John',
        lastName: 'Doe',
        email: 'john@example.com',
        organizationName: 'Acme Inc',
        slug: 'acme-inc',
        password: 'Password123!',
      } as RegisterDto);
    });

    it('should navigate on success', () => {
      authServiceSpy.register.mockReturnValue(of({ description: 'Success' }));

      component.onSubmit();

      expect(toastServiceSpy.success).toHaveBeenCalled();
      expect(routerSpy.navigate).toHaveBeenCalledWith(['/auth/verify-email'], {
        queryParams: { email: 'john@example.com' },
      });
    });

    it('should delegate errors to the error handler', () => {
      const errorResponse = { status: 400 } as any;
      authServiceSpy.register.mockReturnValue(throwError(() => errorResponse));

      component.onSubmit();

      expect(errorHandlerSpy.handleHttpError).toHaveBeenCalledWith(
        errorResponse,
        'Registration failed. Please try again.',
      );
      expect(component.loading()).toBe(false);
    });

    it('should refuse to submit and mark all fields touched when the form is invalid', () => {
      component.form.patchValue({ email: '' });

      component.onSubmit();

      expect(authServiceSpy.register).not.toHaveBeenCalled();
      expect(component.form.get('email')?.touched).toBe(true);
    });
  });

  describe('Social login', () => {
    it('should redirect to the URL returned by loginWithGoogle', () => {
      authServiceSpy.googleLogin.mockReturnValue(of({ url: 'https://accounts.google.com/auth' }));
      const hrefSetter = vi.fn();
      Object.defineProperty(window, 'location', {
        configurable: true,
        value: { get href() { return ''; }, set href(v: string) { hrefSetter(v); } },
      });

      component.loginWithGoogle();

      expect(hrefSetter).toHaveBeenCalledWith('https://accounts.google.com/auth');
    });

    it('should delegate googleLogin errors to the error handler', () => {
      const errorResponse = { status: 500 } as any;
      authServiceSpy.googleLogin.mockReturnValue(throwError(() => errorResponse));

      component.loginWithGoogle();

      expect(errorHandlerSpy.handleHttpError).toHaveBeenCalledWith(
        errorResponse,
        'Failed to initiate Google login',
      );
    });

    it('should delegate microsoftLogin errors to the error handler', () => {
      const errorResponse = { status: 500 } as any;
      authServiceSpy.microsoftLogin.mockReturnValue(throwError(() => errorResponse));

      component.loginWithMicrosoft();

      expect(errorHandlerSpy.handleHttpError).toHaveBeenCalledWith(
        errorResponse,
        'Failed to initiate Microsoft login',
      );
    });
  });

  describe('currentYear', () => {
    it('should return the current calendar year', () => {
      expect(component.currentYear).toBe(new Date().getFullYear());
    });
  });
});
