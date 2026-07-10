import { Component, ChangeDetectionStrategy, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '@core/services/auth.service';
import { FeaturesService } from '@core/services/settings/features.service';
import { OrgFeature } from '@core/models/organization-settings.models';

@Component({
  selector: 'app-teams-features-page',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-xl font-semibold text-slate-900">Features</h1>
        <p class="text-sm text-slate-500 mt-1">Manage team feature toggles</p>
      </div>

      @if (loading()) {
        <div class="text-sm text-slate-400">Loading features...</div>
      }

      @if (error()) {
        <div class="text-sm text-red-500">{{ error() }}</div>
      }

      @if (!loading() && features().length) {
        <div class="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          @for (feature of features(); track feature.key) {
            <div class="flex items-center justify-between px-5 py-4">
              <div>
                <p class="text-sm font-medium text-slate-900">{{ feature.name }}</p>
                @if (feature.description) {
                  <p class="text-xs text-slate-500 mt-0.5">{{ feature.description }}</p>
                }
              </div>
              <button
                type="button"
                (click)="toggle(feature)"
                [disabled]="togglingKey() === feature.key"
                class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none"
                [class.bg-blue-600]="feature.enabled"
                [class.bg-slate-200]="!feature.enabled"
                [class.opacity-50]="togglingKey() === feature.key"
              >
                <span
                  class="pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow ring-0 transition-transform duration-200"
                  [class.translate-x-5]="feature.enabled"
                  [class.translate-x-0]="!feature.enabled"
                ></span>
              </button>
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class TeamsFeaturesPage implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly featuresService = inject(FeaturesService);

  features = signal<OrgFeature[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  togglingKey = signal<string | null>(null);

  ngOnInit(): void {
    const org = this.authService.getCurrentOrganization();
    if (!org) return;

    this.loading.set(true);
    this.featuresService.getFeatures(org.id).subscribe({
      next: (data) => {
        this.features.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Failed to load features.');
        this.loading.set(false);
      },
    });
  }

  toggle(feature: OrgFeature): void {
    const org = this.authService.getCurrentOrganization();
    if (!org || this.togglingKey()) return;

    this.togglingKey.set(feature.key);
    this.featuresService.toggleFeature(org.id, feature.key, !feature.enabled).subscribe({
      next: (updated) => {
        this.features.update(list =>
          list.map(f => f.key === updated.key ? { ...f, enabled: updated.enabled } : f)
        );
        this.togglingKey.set(null);
      },
      error: () => this.togglingKey.set(null),
    });
  }
}
