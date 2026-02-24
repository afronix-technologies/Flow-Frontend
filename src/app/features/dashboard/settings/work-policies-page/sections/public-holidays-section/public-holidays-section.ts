import {
  Component,
  ChangeDetectionStrategy,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';

import { PublicHoliday, HolidayType } from '@core/models/work-policy.models';
import { UiCard } from '@shared/ui/ui-card/ui-card';
import { UiChip } from '@shared/ui/ui-chip/ui-chip';

const NIGERIA_HOLIDAYS: PublicHoliday[] = [
  { id: '1', date: '2026-01-01', name: "New Year's Day", type: 'national', enabled: true },
  { id: '2', date: '2024-04-10', name: 'Eid al Fitr', type: 'religious', enabled: true },
  { id: '3', date: '2026-06-12', name: 'Democracy Day', type: 'national', enabled: true },
  { id: '4', date: '2026-10-01', name: 'Independence Day', type: 'national', enabled: true },
  { id: '5', date: '2026-12-25', name: 'Christmas Day', type: 'religious', enabled: true },
];

@Component({
  selector: 'app-public-holidays-section',
  standalone: true,
  imports: [DatePipe, UiCard, UiChip],
  templateUrl: './public-holidays-section.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PublicHolidaysSection {
  selectedCountry = signal('nigeria');
  holidays = signal<PublicHoliday[]>(NIGERIA_HOLIDAYS);
  showAddForm = signal(false);

  // New holiday form state
  newHolidayName = signal('');
  newHolidayDate = signal('');
  newHolidayType = signal<HolidayType>('custom');

  readonly countries = [
    { value: 'nigeria', label: 'Nigeria' },
    { value: 'ghana', label: 'Ghana' },
    { value: 'kenya', label: 'Kenya' },
    { value: 'south-africa', label: 'South Africa' },
  ];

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
      this.resetNewHolidayForm();
    }
  }

  addCustomHoliday(): void {
    const name = this.newHolidayName().trim();
    const date = this.newHolidayDate();
    if (!name || !date) return;

    const holiday: PublicHoliday = {
      id: crypto.randomUUID(),
      date,
      name,
      type: this.newHolidayType(),
      enabled: true,
    };

    this.holidays.update((list) => [...list, holiday]);
    this.resetNewHolidayForm();
    this.showAddForm.set(false);
  }

  onCountryChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.selectedCountry.set(value);
  }

  chipVariant(type: HolidayType): 'orange' | 'default' {
    return type === 'national' ? 'orange' : 'default';
  }

  chipLabel(type: HolidayType): string {
    return type.charAt(0).toUpperCase() + type.slice(1);
  }

  private resetNewHolidayForm(): void {
    this.newHolidayName.set('');
    this.newHolidayDate.set('');
    this.newHolidayType.set('custom');
  }
}
