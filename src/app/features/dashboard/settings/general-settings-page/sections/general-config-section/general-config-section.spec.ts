import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { GeneralConfigSection } from './general-config-section';
import { OrganizationSettingsService } from '@core/services/settings/organization-settings.service';
import { ToastService } from '@shared/ui/ui-toast/toast';
import { GeneralConfig } from '@core/models/organization-settings.models';

describe('GeneralConfigSection', () => {
  let component: GeneralConfigSection;
  let fixture: ComponentFixture<GeneralConfigSection>;
  let settingsSpy: {
    getGeneralConfig: ReturnType<typeof vi.fn>;
    updateGeneralConfig: ReturnType<typeof vi.fn>;
    uploadLogo: ReturnType<typeof vi.fn>;
    removeLogo: ReturnType<typeof vi.fn>;
  };
  let toastSpy: { success: ReturnType<typeof vi.fn>; error: ReturnType<typeof vi.fn>; info: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    settingsSpy = {
      getGeneralConfig: vi.fn().mockReturnValue(of({} as GeneralConfig)),
      updateGeneralConfig: vi.fn().mockReturnValue(of({} as GeneralConfig)),
      uploadLogo: vi.fn().mockReturnValue(of('https://example.com/logo.png')),
      removeLogo: vi.fn().mockReturnValue(of({} as GeneralConfig)),
    };
    toastSpy = { success: vi.fn(), error: vi.fn(), info: vi.fn() };
  });

  async function createComponent() {
    await TestBed.configureTestingModule({
      imports: [GeneralConfigSection],
      providers: [
        { provide: OrganizationSettingsService, useValue: settingsSpy },
        { provide: ToastService, useValue: toastSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(GeneralConfigSection);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', async () => {
    await createComponent();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should patch the form with the loaded config', async () => {
      settingsSpy.getGeneralConfig.mockReturnValue(of({
        legalName: 'Acme Inc',
        role: 'CEO',
        industry: 'technology',
        companySize: '1-10',
        country: 'NG',
      } as GeneralConfig));

      await createComponent();

      expect(component.form.value).toEqual({
        legalName: 'Acme Inc',
        role: 'CEO',
        industry: 'technology',
        companySize: '1-10',
        country: 'NG',
      });
    });

    it('should default missing fields to empty strings', async () => {
      settingsSpy.getGeneralConfig.mockReturnValue(of({} as GeneralConfig));
      await createComponent();

      expect(component.form.value).toEqual({
        legalName: '',
        role: '',
        industry: '',
        companySize: '',
        country: '',
      });
    });

    it('should set logoPreview when a logoUrl is present', async () => {
      settingsSpy.getGeneralConfig.mockReturnValue(of({ logoUrl: 'https://example.com/a.png' } as GeneralConfig));
      await createComponent();
      expect(component.logoPreview()).toBe('https://example.com/a.png');
    });

    it('should leave logoPreview null when there is no logoUrl', async () => {
      await createComponent();
      expect(component.logoPreview()).toBeNull();
    });

    it('should show an error toast when loading fails', async () => {
      settingsSpy.getGeneralConfig.mockReturnValue(throwError(() => new Error('fail')));
      await createComponent();
      expect(toastSpy.error).toHaveBeenCalledWith('Failed to load general configuration');
    });
  });

  describe('onLogoSelected', () => {
    it('should do nothing when no file is selected', async () => {
      await createComponent();
      const input = document.createElement('input');
      input.type = 'file';
      component.onLogoSelected({ target: input } as unknown as Event);
      expect(component.logoPreview()).toBeNull();
    });

    it('should read the selected file and update logoPreview via FileReader', async () => {
      await createComponent();

      const file = new File(['content'], 'logo.png', { type: 'image/png' });
      const input = document.createElement('input');
      Object.defineProperty(input, 'files', { value: [file] });

      const fakeResult = 'data:image/png;base64,AAAA';
      const readAsDataURLSpy = vi
        .spyOn(FileReader.prototype, 'readAsDataURL')
        .mockImplementation(function (this: FileReader) {
          Object.defineProperty(this, 'result', { value: fakeResult, configurable: true });
          this.onload?.(new Event('load') as ProgressEvent<FileReader>);
        });

      component.onLogoSelected({ target: input } as unknown as Event);

      expect(component.logoPreview()).toBe(fakeResult);
      readAsDataURLSpy.mockRestore();
    });
  });

  describe('removeLogo', () => {
    it('should clear the preview immediately and call the service', async () => {
      await createComponent();
      component.logoPreview.set('https://example.com/a.png');

      component.removeLogo();

      expect(component.logoPreview()).toBeNull();
      expect(settingsSpy.removeLogo).toHaveBeenCalled();
    });

    it('should show a success toast when removal succeeds', async () => {
      await createComponent();
      component.removeLogo();
      expect(toastSpy.success).toHaveBeenCalledWith('Logo removed');
    });

    it('should show an error toast when removal fails', async () => {
      settingsSpy.removeLogo.mockReturnValue(throwError(() => new Error('fail')));
      await createComponent();
      component.removeLogo();
      expect(toastSpy.error).toHaveBeenCalledWith('Failed to remove logo');
    });
  });

  describe('save', () => {
    it('should set saving true then false around the update call', async () => {
      await createComponent();
      component.save();
      expect(component.saving()).toBe(false);
    });

    it('should call updateGeneralConfig with the current form value', async () => {
      await createComponent();
      component.form.patchValue({ legalName: 'New Name' });

      component.save();

      expect(settingsSpy.updateGeneralConfig).toHaveBeenCalledWith(
        expect.objectContaining({ legalName: 'New Name' }),
      );
    });

    it('should show a success toast when the update succeeds', async () => {
      await createComponent();
      component.save();
      expect(toastSpy.success).toHaveBeenCalledWith('General configuration updated');
    });

    it('should show an error toast when the update fails', async () => {
      settingsSpy.updateGeneralConfig.mockReturnValue(throwError(() => new Error('fail')));
      await createComponent();
      component.save();
      expect(toastSpy.error).toHaveBeenCalledWith('Failed to update general configuration');
    });

    it('should also upload the pending logo file if one was selected', async () => {
      await createComponent();

      const file = new File(['content'], 'logo.png', { type: 'image/png' });
      const input = document.createElement('input');
      Object.defineProperty(input, 'files', { value: [file] });
      vi.spyOn(FileReader.prototype, 'readAsDataURL').mockImplementation(function (this: FileReader) {
        this.onload?.(new Event('load') as ProgressEvent<FileReader>);
      });
      component.onLogoSelected({ target: input } as unknown as Event);

      component.save();

      expect(settingsSpy.uploadLogo).toHaveBeenCalledWith(file);
    });

    it('should persist the uploaded logo url via updateGeneralConfig once the upload succeeds', async () => {
      await createComponent();
      settingsSpy.uploadLogo.mockReturnValue(of('https://cdn.example.com/logo.png'));

      const file = new File(['content'], 'logo.png', { type: 'image/png' });
      const input = document.createElement('input');
      Object.defineProperty(input, 'files', { value: [file] });
      vi.spyOn(FileReader.prototype, 'readAsDataURL').mockImplementation(function (this: FileReader) {
        this.onload?.(new Event('load') as ProgressEvent<FileReader>);
      });
      component.onLogoSelected({ target: input } as unknown as Event);

      component.save();

      expect(settingsSpy.updateGeneralConfig).toHaveBeenCalledWith(
        expect.objectContaining({ logoUrl: 'https://cdn.example.com/logo.png' }),
      );
      expect(toastSpy.success).toHaveBeenCalledWith('General configuration updated');
    });

    it('should show an error toast when the logo upload fails, without persisting the form', async () => {
      await createComponent();
      settingsSpy.uploadLogo.mockReturnValue(throwError(() => new Error('fail')));

      const file = new File(['content'], 'logo.png', { type: 'image/png' });
      const input = document.createElement('input');
      Object.defineProperty(input, 'files', { value: [file] });
      vi.spyOn(FileReader.prototype, 'readAsDataURL').mockImplementation(function (this: FileReader) {
        this.onload?.(new Event('load') as ProgressEvent<FileReader>);
      });
      component.onLogoSelected({ target: input } as unknown as Event);

      component.save();

      expect(toastSpy.error).toHaveBeenCalledWith('Failed to upload logo');
      expect(settingsSpy.updateGeneralConfig).not.toHaveBeenCalled();
      expect(component.saving()).toBe(false);
    });
  });
});
