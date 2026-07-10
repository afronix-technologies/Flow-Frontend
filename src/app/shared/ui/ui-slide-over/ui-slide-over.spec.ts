import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { vi } from 'vitest';

import { UiSlideOver } from './ui-slide-over';

describe('UiSlideOver', () => {
  let fixture: ComponentFixture<UiSlideOver>;
  let component: UiSlideOver;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UiSlideOver],
    }).compileComponents();

    fixture = TestBed.createComponent(UiSlideOver);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should default to closed, no title/subtitle, and 70% width', () => {
    expect(component.open()).toBe(false);
    expect(component.title()).toBe('');
    expect(component.subtitle()).toBe('');
    expect(component.width()).toBe('70%');
  });

  it('should not render the backdrop when closed', () => {
    fixture.detectChanges();
    const backdrop = fixture.debugElement.query(By.css('.slide-over-backdrop'));
    expect(backdrop).toBeNull();
  });

  it('should render the backdrop and set aria-modal/open class when open', () => {
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();

    const backdrop = fixture.debugElement.query(By.css('.slide-over-backdrop'));
    const panel = fixture.debugElement.query(By.css('.slide-over-panel'));

    expect(backdrop).not.toBeNull();
    expect(panel.classes['slide-over-panel--open']).toBe(true);
    expect(panel.attributes['aria-modal']).toBe('true');
  });

  it('should render the panel (but not open class) even when closed, to allow slide animation', () => {
    fixture.detectChanges();
    const panel = fixture.debugElement.query(By.css('.slide-over-panel'));
    expect(panel).not.toBeNull();
    expect(panel.classes['slide-over-panel--open']).toBeFalsy();
  });

  it('should display the title and optional subtitle', () => {
    fixture.componentRef.setInput('title', 'Upgrade plan');
    fixture.componentRef.setInput('subtitle', 'Billing');
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('h2')?.textContent).toContain('Upgrade plan');
    expect(el.querySelector('.label-small')?.textContent).toContain('Billing');
  });

  it('should not render a subtitle element when none is provided', () => {
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.label-small')).toBeNull();
  });

  it('should apply the width input as an inline style on the panel', () => {
    fixture.componentRef.setInput('width', '480px');
    fixture.detectChanges();

    const panel: HTMLElement = fixture.nativeElement.querySelector('.slide-over-panel');
    expect(panel.style.width).toBe('480px');
  });

  it('should emit closeRequest when the backdrop is clicked', () => {
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();

    const emitSpy = vi.spyOn(component.closeRequest, 'emit');
    const backdrop: HTMLElement = fixture.nativeElement.querySelector('.slide-over-backdrop');
    backdrop.click();

    expect(emitSpy).toHaveBeenCalled();
  });

  it('should emit closeRequest when the close button is clicked', () => {
    fixture.detectChanges();

    const emitSpy = vi.spyOn(component.closeRequest, 'emit');
    const closeBtn: HTMLElement = fixture.nativeElement.querySelector('.slide-over-close');
    closeBtn.click();

    expect(emitSpy).toHaveBeenCalled();
  });
});
