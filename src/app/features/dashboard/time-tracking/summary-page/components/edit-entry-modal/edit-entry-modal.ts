import {
  ChangeDetectionStrategy,
  Component,
  effect,
  EventEmitter,
  input,
  Output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';

import { TimeTrackingEntry } from '@core/models/time-tracking.models';
import { SelectOption, UiSelect } from '@shared/ui/ui-select/ui-select';
import { UiButton } from '@shared/ui/ui-button/ui-button';

export interface EditEntryPayload {
  entryId: string;
  selectedProject: string;
  notes: string;
  hours: number;
  minutes: number;
}

@Component({
  selector: 'app-edit-entry-modal',
  standalone: true,
  imports: [FormsModule, DialogModule, UiSelect, UiButton],
  templateUrl: './edit-entry-modal.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditEntryModal {
  readonly visible = input<boolean>(false);
  readonly entry = input<TimeTrackingEntry | null>(null);
  readonly projectOptions = input<SelectOption[]>([]);

  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() updateEntry = new EventEmitter<EditEntryPayload>();

  protected readonly selectedProject = signal('');
  protected readonly notes = signal('');
  protected readonly hours = signal(0);
  protected readonly minutes = signal(0);

  protected readonly entryDateLabel = signal('');

  constructor() {
    effect(() => {
      const entry = this.entry();
      if (!this.visible() || !entry) return;

      // Match project option by label (entry.projectName === option.label)
      const matched = this.projectOptions().find((o) => o.label === entry.projectName);
      this.selectedProject.set(matched?.value ?? this.projectOptions()[0]?.value ?? '');

      this.notes.set('');

      // Only pre-fill time if the entry already has logged time (not 00:00)
      const [h, m] = entry.duration.split(':').map(Number);
      const hasLoggedTime = (h ?? 0) > 0 || (m ?? 0) > 0;
      this.hours.set(hasLoggedTime ? (h ?? 0) : 0);
      this.minutes.set(hasLoggedTime ? (m ?? 0) : 0);

      const [year, month, day] = entry.entryDate.split('-').map(Number);
      this.entryDateLabel.set(
        new Intl.DateTimeFormat('en-GB', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }).format(new Date(year, (month ?? 1) - 1, day ?? 1)),
      );
    });
  }

  protected close(): void {
    this.visibleChange.emit(false);
  }

  protected submit(): void {
    const entry = this.entry();
    if (!entry) return;
    this.updateEntry.emit({
      entryId: entry.id,
      selectedProject: this.selectedProject(),
      notes: this.notes(),
      hours: this.hours(),
      minutes: this.minutes(),
    });
    this.close();
  }
}
