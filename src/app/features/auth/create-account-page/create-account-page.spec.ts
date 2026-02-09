import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { CreateAccountPage } from './create-account-page';
import { AuthService } from '@core/services/auth.service';
import { ToastService } from '@shared/ui/ui-toast/toast';
import { Router } from '@angular/router';
import { Title, Meta } from '@angular/platform-browser';
import { of, throwError } from 'rxjs';
import { RegisterDto } from '@core/models/auth.models';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Check, X, Eye, EyeOff } from 'lucide-angular';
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
  let toastServiceSpy: any;
  let routerSpy: any;
  let titleSpy: any;
  let metaSpy: any;

  beforeEach(async () => {
    authServiceSpy = createSpyObj('AuthService', ['register']);
    toastServiceSpy = createSpyObj('ToastService', ['success', 'error', 'info']);
    routerSpy = createSpyObj('Router', ['navigate']);
    titleSpy = createSpyObj('Title', ['setTitle']);
    metaSpy = createSpyObj('Meta', ['updateTag']);

    await TestBed.configureTestingModule({
      imports: [
        CreateAccountPage,
        FormsModule,
        LucideAngularModule.pick({ Check, X, Eye, EyeOff }),
      ],
      providers: [
        { provide: AuthService, useValue: authServiceSpy },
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

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(titleSpy.setTitle).toHaveBeenCalled();
  });

  describe('Step 1: Account Information', () => {
    it('should initialize with empty form', () => {
      expect(component.currentStep).toBe(1);
      expect(component.firstName).toBe('');
      expect(component.lastName).toBe('');
      expect(component.email).toBe('');
      expect(component.companyName).toBe('');
    });

    it('should validate step 1 correctly', () => {
      // Initially invalid
      expect(component.isStep1Valid()).toBe(false);

      // Fill data
      component.firstName = 'John';
      component.lastName = 'Doe';
      component.email = 'john@example.com';
      component.companyName = 'Acme Inc';

      // Should be valid now
      expect(component.isStep1Valid()).toBe(true);
    });

    it('should show errors when clicking continue with invalid data', () => {
      component.firstName = '';
      component.nextStep();
      expect(toastServiceSpy.error).toHaveBeenCalled();
    });

    it('should navigate to step 2 when data is valid', () => {
      component.firstName = 'John';
      component.lastName = 'Doe';
      component.email = 'john@example.com';
      component.companyName = 'Acme Inc';

      component.nextStep();

      expect(component.currentStep).toBe(2);
    });
  });

  describe('Step 2: Password', () => {
    beforeEach(() => {
      // Move to step 2
      component.firstName = 'John';
      component.lastName = 'Doe';
      component.email = 'john@example.com';
      component.companyName = 'Acme Inc';
      component.currentStep = 2;
    });

    it('should validate password strength', () => {
      component.password = 'weak';
      component.validatePassword();
      expect(component.passwordStrength).toBe('weak');

      component.password = 'StrongP@ssw0rd'; // Meets all requirements
      component.validatePassword();
      expect(component.passwordStrength).toBe('strong');
      expect(component.passwordError).toBe('');
    });

    it('should validate password match', () => {
      component.password = 'Password123!';
      component.confirmPassword = 'Password1234';
      component.validateConfirmPassword();
      expect(component.confirmPasswordError).toBeTruthy();

      component.confirmPassword = 'Password123!';
      component.validateConfirmPassword();
      expect(component.confirmPasswordError).toBe('');
    });

    it('should succeed step 2 validation with valid data', () => {
      component.password = 'Password123!';
      component.confirmPassword = 'Password123!';
      component.validatePassword(); // Updates requirements

      expect(component.isStep2Valid()).toBe(true);
    });
  });

  describe('Submission', () => {
    beforeEach(() => {
      // Verify everything
      component.firstName = 'John';
      component.lastName = 'Doe';
      component.email = 'john@example.com';
      component.companyName = 'Acme Inc';
      component.password = 'Password123!';
      component.confirmPassword = 'Password123!';
      component.validatePassword();
      component.currentStep = 3;
    });

    it('should call register on submit', () => {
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
      expect(routerSpy.navigate).toHaveBeenCalledWith(['/auth/verify-email'], expect.any(Object));
    });

    it('should handle array errors', () => {
      const errorResponse = {
        error: {
          message: ['firstName is too short', 'lastName is too short'],
        },
      };
      authServiceSpy.register.mockReturnValue(throwError(() => errorResponse));

      component.onSubmit();

      expect(toastServiceSpy.error).toHaveBeenCalledWith(
        'firstName is too short\nlastName is too short',
      );
    });

    it('should handle string errors', () => {
      const errorResponse = {
        error: {
          message: 'Email already exists',
        },
      };
      authServiceSpy.register.mockReturnValue(throwError(() => errorResponse));

      component.onSubmit();

      expect(toastServiceSpy.error).toHaveBeenCalledWith('Email already exists');
    });
  });
});
