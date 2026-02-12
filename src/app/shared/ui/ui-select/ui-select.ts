import {
  Component,
  Input,
  Output,
  EventEmitter,
  forwardRef,
  ElementRef,
  HostListener,
  ChangeDetectionStrategy,
  inject,
  input,
  output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';
import { fadeAnimation } from '../../animations/fade.animation';

export interface SelectOption {
  value: any;
  label: string;
}

@Component({
  selector: 'ui-select',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ui-select.html',
  styleUrls: ['./ui-select.css'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiSelect),
      multi: true,
    },
  ],
  animations: [fadeAnimation],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiSelect implements ControlValueAccessor {
  label = input<string>('');
  placeholder = input<string>('Select an option');
  options = input<SelectOption[]>([]);
  error = input<string>('');
  hint = input<string>('');
  @Input() disabled: boolean = false; // Must stay as @Input for CVA setDisabledState

  selectionChange = output<any>();

  value: any = null;
  isOpen: boolean = false;

  searchTerm: string = '';

  // To handle outside click
  private elementRef = inject(ElementRef);

  @HostListener('document:click', ['$event'])
  onClickOutside(event: Event) {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.isOpen = false;
      this.onTouched();
    }
  }

  get selectedLabel(): string {
    const selected = this.options().find((opt) => opt.value === this.value);
    return selected ? selected.label : '';
  }

  get filteredOptions(): SelectOption[] {
    if (!this.searchTerm) return this.options();
    return this.options().filter((opt) =>
      opt.label.toLowerCase().includes(this.searchTerm.toLowerCase()),
    );
  }

  toggleDropdown() {
    if (this.disabled) return;
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      this.searchTerm = ''; // Reset search on open
      this.onTouched();
    }
  }

  selectOption(option: SelectOption) {
    this.value = option.value;
    this.isOpen = false;
    this.onChange(this.value);
    this.selectionChange.emit(this.value);
  }

  // ControlValueAccessor methods
  onChange: any = () => {};
  onTouched: any = () => {};

  writeValue(value: any): void {
    this.value = value;
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }
}
