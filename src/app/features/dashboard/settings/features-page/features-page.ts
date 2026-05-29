import { ChangeDetectionStrategy, Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

import { AuthService } from '@core/services/auth.service';
import { FeaturesService } from '@core/services/settings/features.service';
import { CatalogueFeature } from '@core/models/billing.models';
import { PageHeader } from '@shared/ui/page-header/page-header';
import { UiButton } from '@shared/ui/ui-button/ui-button';
import { UiBadge } from '@shared/ui/ui-badge/ui-badge';
import { UiIcon } from '@shared/ui/ui-icon/ui-icon';

const PACK_LABELS: Record<string, string> = {
  'workforce-pack': 'Workforce Pack',
  'time-pack':      'Time Tracking Pack',
};

const CONFIG_LABELS: Record<string, string> = {
  'project-management': 'Project Management',
  'workforce':          'Workforce Management',
  'time-tracking':      'Time Tracking',
};

@Component({
  selector: 'app-features-page',
  standalone: true,
  imports: [CommonModule, RouterModule, PageHeader, UiButton, UiBadge, UiIcon],
  templateUrl: './features-page.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeaturesPage implements OnInit {
  private readonly auth    = inject(AuthService);
  private readonly service = inject(FeaturesService);

  loading      = signal(true);
  all          = signal<CatalogueFeature[]>([]);
  togglingKey  = signal<string | null>(null);

  planFeatures  = computed(() => this.all().filter(f => f.source === 'plan' && !f.requiresUpgrade));
  packFeatures  = computed(() => this.all().filter(f => f.source === 'pack'));
  lockedFeatures = computed(() => this.all().filter(f => f.requiresUpgrade));

  packGroups = computed(() => {
    const groups = new Map<string, CatalogueFeature[]>();
    for (const f of this.packFeatures()) {
      const id = f.packId ?? 'other';
      if (!groups.has(id)) groups.set(id, []);
      groups.get(id)!.push(f);
    }
    return [...groups.entries()].map(([id, features]) => ({ id, label: PACK_LABELS[id] ?? id, features }));
  });

  ngOnInit(): void {
    const org = this.auth.getCurrentOrganization();
    if (!org) return;
    this.service.getCatalogue(org.id).subscribe(data => {
      this.all.set(data);
      this.loading.set(false);
    });
  }

  toggle(feature: CatalogueFeature): void {
    const org = this.auth.getCurrentOrganization();
    if (!org || this.togglingKey()) return;
    this.togglingKey.set(feature.key);
    this.service.toggleCatalogueFeature(org.id, feature.key, !feature.enabled).subscribe({
      next: updated => {
        this.all.update(list => list.map(f => f.key === updated.key ? updated : f));
        this.togglingKey.set(null);
      },
      error: () => this.togglingKey.set(null),
    });
  }

  configLabel(key: string): string { return CONFIG_LABELS[key] ?? key; }
}
