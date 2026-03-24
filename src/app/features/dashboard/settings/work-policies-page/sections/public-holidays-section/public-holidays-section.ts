import {
  Component,
  ChangeDetectionStrategy,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';

import { PublicHoliday, HolidayType } from '@core/models/work-policy.models';
import { UiCard } from '@shared/ui/ui-card/ui-card';
import { UiChip } from '@shared/ui/ui-chip/ui-chip';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiInput } from '@shared/ui/ui-input/ui-input';
import { UiSelect, SelectOption } from '@shared/ui/ui-select/ui-select';
import { UiTable, UiTableHeader, UiTableRow, UiTableFooter } from '@shared/ui/ui-table/ui-table';
import { UiTableActionMenu, TableActionItem } from '@shared/ui/ui-table/ui-table-action-menu';

const NIGERIA_HOLIDAYS: PublicHoliday[] = [
  { id: '1', date: '2026-01-01', name: "New Year's Day", type: 'national', enabled: true },
  { id: '2', date: '2026-04-10', name: 'Eid al Fitr', type: 'religious', enabled: true },
  { id: '3', date: '2026-06-12', name: 'Democracy Day', type: 'national', enabled: true },
  { id: '4', date: '2026-10-01', name: 'Independence Day', type: 'national', enabled: true },
  { id: '5', date: '2026-12-25', name: 'Christmas Day', type: 'religious', enabled: true },
];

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
    UiTableFooter,
    UiTableActionMenu,
  ],
  templateUrl: './public-holidays-section.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicHolidaysSection {
  holidays = signal<PublicHoliday[]>(NIGERIA_HOLIDAYS);
  showAddForm = signal(false);

  readonly countryOptions: SelectOption[] = [
    { value: 'nigeria', label: 'Nigeria' },
    { value: 'ghana', label: 'Ghana' },
    { value: 'kenya', label: 'Kenya' },
    { value: 'south-africa', label: 'South Africa' },
  ];

  readonly holidayTypeOptions: SelectOption[] = [
    { value: 'custom', label: 'Custom' },
    { value: 'national', label: 'National' },
    { value: 'religious', label: 'Religious' },
  ];

  countryControl = new FormControl('nigeria', { nonNullable: true });

  addForm = new FormGroup({
    name: new FormControl('', { nonNullable: true }),
    date: new FormControl('', { nonNullable: true }),
    type: new FormControl<HolidayType>('custom', { nonNullable: true }),
  });

  toggleHoliday(id: string): void {
    this.holidays.update((list) =>
      list.map((h) => (h.id === id ? { ...h, enabled: !h.enabled } : h)),
    );
  }

  removeHoliday(id: string): void {
    this.holidays.update((list) => list.filter((h) => h.id !== id));
  }

  toggleAddForm(): void {
    this.showAddForm.update((v) => !v);
    if (!this.showAddForm()) {
      this.addForm.reset();
    }
  }

  addCustomHoliday(): void {
    const { name, date, type } = this.addForm.getRawValue();
    if (!name.trim() || !date) return;

    const holiday: PublicHoliday = {
      id: crypto.randomUUID(),
      date,
      name: name.trim(),
      type,
      enabled: true,
    };

    this.holidays.update((list) => [...list, holiday]);
    this.addForm.reset();
    this.showAddForm.set(false);
  }

  rowActions(holiday: PublicHoliday): TableActionItem[] {
    return [
      {
        label: holiday.enabled ? 'Disable' : 'Enable',
        icon: holiday.enabled ? 'pi-eye-slash' : 'pi-eye',
        action: () => this.toggleHoliday(holiday.id),
      },
      {
        label: 'Remove',
        icon: 'pi-trash',
        danger: true,
        action: () => this.removeHoliday(holiday.id),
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
