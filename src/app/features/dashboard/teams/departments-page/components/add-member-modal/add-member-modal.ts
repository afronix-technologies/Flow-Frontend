import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiInput } from '@shared/ui/ui-input/ui-input';
import { UiSelect, SelectOption } from '@shared/ui/ui-select/ui-select';
import { CreateTeamMemberDto, UserRole } from '@core/models/team-management.models';

@Component({
  selector: 'app-add-member-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DialogModule, UiButton, UiInput, UiSelect],
  templateUrl: './add-member-modal.html',
  styleUrl: './add-member-modal.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddMemberModalComponent {
  @Input() visible = false;
  @Input() saving = false;
  @Input() departmentName = '';
  @Input() departmentId = '';
  @Input() departmentOptions: SelectOption[] = [];
  @Input() projectOptions: SelectOption[] = [];
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() saveMember = new EventEmitter<CreateTeamMemberDto>();

  readonly currentStep = signal(1);

  readonly genderOptions: SelectOption[] = [
    { value: 'male', label: 'Male' },
    { value: 'female', label: 'Female' },
    { value: 'non-binary', label: 'Non-binary' },
    { value: 'prefer-not', label: 'Prefer not to say' },
  ];

  readonly roleCards = [
    {
      value: 'staff',
      title: 'Staff',
      description: 'Basic access to their own tasks and time tracking',
      permissions: [
        { label: 'View own tasks', enabled: true },
        { label: 'Log time', enabled: true },
        { label: 'View own reports', enabled: true },
        { label: 'Cannot manage others', enabled: false },
      ],
    },
    {
      value: 'manager',
      title: 'Manager',
      description: 'Full department management and reporting access',
      permissions: [
        { label: 'All Team Lead permissions', enabled: true },
        { label: 'Manage department', enabled: true },
        { label: 'Create and manage projects', enabled: true },
        { label: 'Cannot access billing/company settings', enabled: false },
      ],
    },
    {
      value: 'administration',
      title: 'Administration',
      description: 'Full system access including settings and billing',
      permissions: [
        { label: 'All Manager permissions', enabled: true },
        { label: 'Manage all users', enabled: true },
        { label: 'Company settings', enabled: true },
        { label: 'Billing and payments', enabled: false },
      ],
    },
    {
      value: 'team-lead',
      title: 'Team Lead',
      description: 'Can manage team members and oversee projects',
      permissions: [
        { label: 'All Staff permissions', enabled: true },
        { label: 'Assign tasks to team', enabled: true },
        { label: 'Approve time logs', enabled: true },
        { label: 'View team reports', enabled: false },
      ],
    },
  ] as const;

  form = new FormGroup({
    fullName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)],
    }),
    phone: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6)],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    dateOfBirth: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    gender: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    address: new FormControl('', { nonNullable: true }),
    departmentId: new FormControl('', { nonNullable: true }),
    userRole: new FormControl<UserRole>('staff', { nonNullable: true, validators: [Validators.required] }),
    projectAccess: new FormControl('', { nonNullable: true }),
    notifyTaskAssignments: new FormControl(true, { nonNullable: true }),
    notifyDeadlineReminders: new FormControl(true, { nonNullable: true }),
    notifyDailySummary: new FormControl(true, { nonNullable: true }),
    notifyWeeklyReport: new FormControl(false, { nonNullable: true }),
    notifyTeamUpdates: new FormControl(false, { nonNullable: true }),
  });

  close(): void {
    this.visible = false;
    this.currentStep.set(1);
    this.form.reset({
      fullName: '',
      phone: '',
      email: '',
      dateOfBirth: '',
      gender: '',
      address: '',
      departmentId: this.departmentId,
      userRole: 'staff',
      projectAccess: '',
      notifyTaskAssignments: true,
      notifyDeadlineReminders: true,
      notifyDailySummary: true,
      notifyWeeklyReport: false,
      notifyTeamUpdates: false,
    });
    this.visibleChange.emit(false);
  }

  submit(): void {
    if (this.saving) {
      return;
    }

    if (this.currentStep() === 1) {
      this.validateStepOne();
      if (
        this.form.controls.fullName.invalid ||
        this.form.controls.phone.invalid ||
        this.form.controls.email.invalid ||
        this.form.controls.dateOfBirth.invalid ||
        this.form.controls.gender.invalid
      ) {
        return;
      }

      this.currentStep.set(2);
      return;
    }

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.saveMember.emit({
      fullName: value.fullName.trim(),
      phone: value.phone.trim(),
      email: value.email.trim(),
      dateOfBirth: value.dateOfBirth,
      gender: value.gender,
      address: value.address.trim(),
      departmentId: this.departmentId || value.departmentId || undefined,
      userRole: value.userRole,
      projectAccess: value.projectAccess || undefined,
      notificationSettings: {
        taskAssignments: value.notifyTaskAssignments,
        deadlineReminders: value.notifyDeadlineReminders,
        dailySummary: value.notifyDailySummary,
        weeklyReport: value.notifyWeeklyReport,
        teamUpdates: value.notifyTeamUpdates,
      },
    });
  }

  goBack(): void {
    if (this.currentStep() > 1) {
      this.currentStep.update((step) => step - 1);
    }
  }

  selectRole(role: UserRole): void {
    this.form.controls.userRole.setValue(role);
  }

  error(control: keyof AddMemberFormControls): string {
    const c = this.form.controls[control];
    if (!c.touched) return '';
    if (c.hasError('required')) {
      if (control === 'email') return 'Email is required.';
      if (control === 'phone') return 'Phone number is required.';
      if (control === 'dateOfBirth') return 'Date of birth is required.';
      if (control === 'gender') return 'Gender is required.';
      return 'This field is required.';
    }
    if (c.hasError('email')) return 'Enter a valid email.';
    if (c.hasError('minlength') && control === 'fullName') return 'Full name is too short.';
    if (c.hasError('minlength') && control === 'phone') return 'Enter a valid phone number.';
    return '';
  }

  private validateStepOne(): void {
    this.form.controls.fullName.markAsTouched();
    this.form.controls.phone.markAsTouched();
    this.form.controls.email.markAsTouched();
    this.form.controls.dateOfBirth.markAsTouched();
    this.form.controls.gender.markAsTouched();
  }
}

type AddMemberFormControls = {
  fullName: FormControl<string>;
  phone: FormControl<string>;
  email: FormControl<string>;
  dateOfBirth: FormControl<string>;
  gender: FormControl<string>;
  address: FormControl<string>;
  departmentId: FormControl<string>;
  userRole: FormControl<UserRole>;
  projectAccess: FormControl<string>;
  notifyTaskAssignments: FormControl<boolean>;
  notifyDeadlineReminders: FormControl<boolean>;
  notifyDailySummary: FormControl<boolean>;
  notifyWeeklyReport: FormControl<boolean>;
  notifyTeamUpdates: FormControl<boolean>;
};
