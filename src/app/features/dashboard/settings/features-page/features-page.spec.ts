import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { FeaturesPage } from './features-page';
import { AuthService } from '@core/services/auth.service';
import { FeaturesService } from '@core/services/settings/features.service';
import { CatalogueFeature } from '@core/models/billing.models';

function makeFeature(overrides: Partial<CatalogueFeature>): CatalogueFeature {
  return {
    key: 'k1',
    name: 'Feature',
    description: '',
    sourceConfig: 'time-tracking',
    minimumPlan: 'Free',
    enabled: false,
    source: 'plan',
    packId: null,
    requiresUpgrade: false,
    ...overrides,
  };
}

describe('FeaturesPage', () => {
  let component: FeaturesPage;
  let fixture: ComponentFixture<FeaturesPage>;
  let authSpy: { getCurrentOrganization: ReturnType<typeof vi.fn> };
  let featuresSpy: { getCatalogue: ReturnType<typeof vi.fn>; toggleFeature: ReturnType<typeof vi.fn> };

  const org = { id: 'org_1' } as any;

  beforeEach(() => {
    authSpy = { getCurrentOrganization: vi.fn().mockReturnValue(org) };
    featuresSpy = {
      getCatalogue: vi.fn().mockReturnValue(of([])),
      toggleFeature: vi.fn().mockReturnValue(of(makeFeature({ key: 'k1', enabled: true }))),
    };
  });

  async function createComponent() {
    await TestBed.configureTestingModule({
      imports: [FeaturesPage],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: authSpy },
        { provide: FeaturesService, useValue: featuresSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FeaturesPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', async () => {
    await createComponent();
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should not load the catalogue without a current organization', async () => {
      authSpy.getCurrentOrganization.mockReturnValue(null);
      await createComponent();

      expect(featuresSpy.getCatalogue).not.toHaveBeenCalled();
      expect(component.loading()).toBe(true);
    });

    it('should load the catalogue for the current organization and stop loading', async () => {
      const features = [makeFeature({ key: 'k1' })];
      featuresSpy.getCatalogue.mockReturnValue(of(features));

      await createComponent();

      expect(featuresSpy.getCatalogue).toHaveBeenCalledWith('org_1');
      expect(component.all()).toEqual(features);
      expect(component.loading()).toBe(false);
    });
  });

  describe('derived feature lists', () => {
    beforeEach(() => {
      featuresSpy.getCatalogue.mockReturnValue(of([
        makeFeature({ key: 'plan-1', source: 'plan', requiresUpgrade: false }),
        makeFeature({ key: 'plan-locked', source: 'plan', requiresUpgrade: true }),
        makeFeature({ key: 'pack-1', source: 'pack', packId: 'workforce-pack', requiresUpgrade: false }),
        makeFeature({ key: 'pack-2', source: 'pack', packId: 'time-pack', requiresUpgrade: false }),
        makeFeature({ key: 'pack-locked', source: 'pack', packId: 'workforce-pack', requiresUpgrade: true }),
      ]));
    });

    it('planFeatures should include only unlocked plan-sourced features', async () => {
      await createComponent();
      expect(component.planFeatures().map(f => f.key)).toEqual(['plan-1']);
    });

    it('packFeatures should include all pack-sourced features regardless of lock state', async () => {
      await createComponent();
      expect(component.packFeatures().map(f => f.key).sort()).toEqual(['pack-1', 'pack-2', 'pack-locked'].sort());
    });

    it('lockedFeatures should include every feature that requires an upgrade', async () => {
      await createComponent();
      expect(component.lockedFeatures().map(f => f.key).sort()).toEqual(['pack-locked', 'plan-locked'].sort());
    });

    it('packGroups should group pack features by packId with friendly labels', async () => {
      await createComponent();
      const groups = component.packGroups();
      const workforce = groups.find(g => g.id === 'workforce-pack')!;
      const time = groups.find(g => g.id === 'time-pack')!;

      expect(workforce.label).toBe('Workforce Pack');
      expect(workforce.features.map(f => f.key).sort()).toEqual(['pack-1', 'pack-locked'].sort());
      expect(time.label).toBe('Time Tracking Pack');
      expect(time.features.map(f => f.key)).toEqual(['pack-2']);
    });

    it('packGroups should fall back to the raw id label for unknown pack ids', async () => {
      featuresSpy.getCatalogue.mockReturnValue(of([
        makeFeature({ key: 'p1', source: 'pack', packId: 'mystery-pack' }),
      ]));
      await createComponent();
      const groups = component.packGroups();
      expect(groups[0].label).toBe('mystery-pack');
    });

    it('packGroups should bucket pack features with no packId under "other"', async () => {
      featuresSpy.getCatalogue.mockReturnValue(of([
        makeFeature({ key: 'p1', source: 'pack', packId: null }),
      ]));
      await createComponent();
      const groups = component.packGroups();
      expect(groups[0].id).toBe('other');
    });
  });

  describe('toggle', () => {
    it('should do nothing without a current organization', async () => {
      await createComponent();
      authSpy.getCurrentOrganization.mockReturnValue(null);

      component.toggle(makeFeature({ key: 'k1' }));

      expect(featuresSpy.toggleFeature).not.toHaveBeenCalled();
    });

    it('should ignore a new toggle while one is already in flight', async () => {
      await createComponent();
      component.togglingKey.set('other-key');

      component.toggle(makeFeature({ key: 'k1' }));

      expect(featuresSpy.toggleFeature).not.toHaveBeenCalled();
    });

    it('should call toggleFeature with the inverted enabled state', async () => {
      await createComponent();
      component.toggle(makeFeature({ key: 'k1', enabled: false }));

      expect(featuresSpy.toggleFeature).toHaveBeenCalledWith('org_1', 'k1', true);
    });

    it('should update the matching feature in the list on success and clear togglingKey', async () => {
      featuresSpy.getCatalogue.mockReturnValue(of([makeFeature({ key: 'k1', enabled: false })]));
      featuresSpy.toggleFeature.mockReturnValue(of(makeFeature({ key: 'k1', enabled: true })));
      await createComponent();

      component.toggle(component.all()[0]);

      expect(component.all()[0].enabled).toBe(true);
      expect(component.togglingKey()).toBeNull();
    });

    it('should clear togglingKey on error without changing the list', async () => {
      const original = [makeFeature({ key: 'k1', enabled: false })];
      featuresSpy.getCatalogue.mockReturnValue(of(original));
      featuresSpy.toggleFeature.mockReturnValue(throwError(() => new Error('fail')));
      await createComponent();

      component.toggle(component.all()[0]);

      expect(component.togglingKey()).toBeNull();
      expect(component.all()[0].enabled).toBe(false);
    });
  });

  describe('configLabel', () => {
    it('should return the friendly label for a known config key', async () => {
      await createComponent();
      expect(component.configLabel('workforce')).toBe('Workforce Management');
    });

    it('should fall back to the raw key for an unknown config', async () => {
      await createComponent();
      expect(component.configLabel('unknown')).toBe('unknown');
    });
  });
});
