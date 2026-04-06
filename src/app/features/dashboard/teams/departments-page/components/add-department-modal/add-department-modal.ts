import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';

import { TeamManager, CreateDepartmentDto } from '@core/models/team-management.models';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { SelectOption, UiSelect } from '@shared/ui/ui-select/ui-select';

@Component({
  selector: 'app-add-department-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DialogModule, UiButton, UiSelect],
  templateUrl: './add-department-modal.html',
  styleUrl: './add-department-modal.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddDepartmentModalComponent implements OnChanges {
  @Input() visible = false;
  @Input() saving = false;
  @Input() managers: TeamManager[] = [];

  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() saveDepartment = new EventEmitter<CreateDepartmentDto>();

  readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)],
    }),
    managerId: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    description: new FormControl('', { nonNullable: true }),
  });

  get managerOptions(): SelectOption[] {
    return this.managers.map((manager) => ({
      value: manager.id,
      label: `${manager.fullName} · ${manager.roleTitle}`,
    }));
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['visible']?.currentValue === true) {
      this.form.reset({
        name: '',
        managerId: '',
        description: '',
      });
    }
  }

  close(): void {
    this.visible = false;
    this.visibleChange.emit(false);
  }

  submit(): void {
    if (this.form.invalid || this.saving) {
      this.form.markAllAsTouched();
      return;
    }

    const { name, managerId, description } = this.form.getRawValue();

    this.saveDepartment.emit({
      name: name.trim(),
      managerId,
      description: description.trim() || undefined,
    });
  }

  controlError(controlName: 'name' | 'managerId'): string {
    const control = this.form.controls[controlName];

    if (!control.touched) return '';

    if (control.hasError('required')) {
      return controlName === 'name' ? 'Department name is required.' : 'Please select a manager.';
    }

    if (control.hasError('minlength')) {
      return 'Department name must be at least 2 characters.';
    }

    return '';
  }
}
