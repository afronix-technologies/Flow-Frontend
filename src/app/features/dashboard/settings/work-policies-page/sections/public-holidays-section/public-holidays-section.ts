import {
  Component,
  ChangeDetectionStrategy,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import {
  HolidayCountry,
  HolidayType,
  PublicHoliday,
  CreateHolidayDto,
} from '@core/models/work-policy.models';
import { WorkPolicyService } from '@core/services/settings/work-policy.service';
import { AuthService } from '@core/services/auth.service';
import { UiCard } from '@shared/ui/ui-card/ui-card';
import { UiChip } from '@shared/ui/ui-chip/ui-chip';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiInput } from '@shared/ui/ui-input/ui-input';
import { UiSelect, SelectOption } from '@shared/ui/ui-select/ui-select';
import { UiTable, UiTableHeader, UiTableRow } from '@shared/ui/ui-table/ui-table';
import { UiTableActionMenu, TableActionItem } from '@shared/ui/ui-table/ui-table-action-menu';

@Component({
  selector: 'app-public-holidays-section',
  standalone: true,
  imports: [
    DatePipe,
    ReactiveFormsModule,
    UiCard,
    UiChip,
    UiButton,
    UiInput,
    UiSelect,
    UiTable,
    UiTableHeader,
    UiTableRow,
    UiTableActionMenu,
  ],
  templateUrl: './public-holidays-section.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicHolidaysSection implements OnInit {
  private readonly service     = inject(WorkPolicyService);
  private readonly authService = inject(AuthService);
  private readonly destroyRef  = inject(DestroyRef);

  private get orgId(): string {
    return this.authService.getCurrentOrganization()?.id ?? 'demo-org';
  }

  readonly holidays       = signal<PublicHoliday[]>([]);
  readonly countryOptions = signal<SelectOption[]>([]);
  readonly showAddForm    = signal(false);
  readonly loading        = signal(false);
  readonly importing      = signal(false);

  countryControl = new FormControl('NG', { nonNullable: true });

  addForm = new FormGroup({
    name: new FormControl('',         { nonNullable: true }),
    date: new FormControl('',         { nonNullable: true }),
    type: new FormControl<HolidayType>('custom', { nonNullable: true }),
  });

  readonly holidayTypeOptions: SelectOption[] = [
    { value: 'custom',    label: 'Custom'    },
    { value: 'national',  label: 'National'  },
    { value: 'religious', label: 'Religious' },
  ];

  ngOnInit(): void {
    // Load countries
    this.service.getCountries()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((countries: HolidayCountry[]) => {
        this.countryOptions.set(
          countries.map((c) => ({ value: c.countryCode, label: c.name })),
        );
      });

    // Load existing holidays
    this.loading.set(true);
    this.service.listHolidays(this.orgId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next:  (data) => { this.holidays.set(data); this.loading.set(false); },
        error: ()     => this.loading.set(false),
      });
  }

  importHolidays(): void {
    if (this.importing()) return;
    this.importing.set(true);
    this.service.importHolidays(this.orgId, { country: this.countryControl.value })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next:  (res) => { this.holidays.set(res.holidays); this.importing.set(false); },
        error: ()    => this.importing.set(false),
      });
  }

  toggleHoliday(holiday: PublicHoliday): void {
    this.service.updateHoliday(this.orgId, holiday.id, { enabled: !holiday.enabled })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((updated) => {
        this.holidays.update((list) =>
          list.map((h) => (h.id === updated.id ? updated : h)),
        );
      });
  }

  removeHoliday(holiday: PublicHoliday): void {
    // Only custom holidays can be deleted — others should just be toggled off
    if (holiday.type !== 'custom') {
      this.toggleHoliday({ ...holiday, enabled: true }); // disable instead
      return;
    }
    this.service.deleteHoliday(this.orgId, holiday.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.holidays.update((list) => list.filter((h) => h.id !== holiday.id));
      });
  }

  toggleAddForm(): void {
    this.showAddForm.update((v) => !v);
    if (!this.showAddForm()) this.addForm.reset();
  }

  addCustomHoliday(): void {
    const { name, date, type } = this.addForm.getRawValue();
    if (!name.trim() || !date) return;

    const dto: CreateHolidayDto = { name: name.trim(), date, type };
    this.service.createHoliday(this.orgId, dto)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((created) => {
        this.holidays.update((list) => [...list, created]);
        this.addForm.reset();
        this.showAddForm.set(false);
      });
  }

  rowActions(holiday: PublicHoliday): TableActionItem[] {
    return [
      {
        label:  holiday.enabled ? 'Disable' : 'Enable',
        icon:   holiday.enabled ? 'pi-eye-slash' : 'pi-eye',
        action: () => this.toggleHoliday(holiday),
      },
      {
        label:  holiday.type === 'custom' ? 'Delete' : 'Disable',
        icon:   'pi-trash',
        danger: true,
        action: () => this.removeHoliday(holiday),
      },
    ];
  }

  chipVariant(type: HolidayType): 'orange' | 'default' {
    return type === 'national' ? 'orange' : 'default';
  }

  chipLabel(type: HolidayType): string {
    return type.charAt(0).toUpperCase() + type.slice(1);
  }
}
