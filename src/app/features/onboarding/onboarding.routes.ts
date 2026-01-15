import { Routes } from '@angular/router';
import { OnboardingLayout } from './onboarding-layout/onboarding-layout';
import { StepPersonalInfo } from './steps/step-personal-info/step-personal-info';
import { StepTeamOrganization } from './steps/step-team-organization/step-team-organization';
import { StepChooseTemplate } from './steps/step-choose-template/step-choose-template';
import { StepTeamInvite } from './steps/step-team-invite/step-team-invite';
import { StepCompletion } from './steps/step-completion/step-completion';
import { importProvidersFrom } from '@angular/core';
import {
  LucideAngularModule,
  AlertCircle,
  ShieldCheck,
  Lock,
  Plus,
  FileText,
  Users,
  Timer,
  Briefcase,
  Lamp,
  Clock,
  X,
  Monitor,
  RefreshCw,
  Check,
} from 'lucide-angular';

export const ONBOARDING_ROUTES: Routes = [
  {
    path: '',
    component: OnboardingLayout,
    providers: [
      importProvidersFrom(
        LucideAngularModule.pick({
          AlertCircle,
          ShieldCheck,
          Lock,
          Plus,
          FileText,
          Users,
          Timer,
          Briefcase,
          Lamp,
          Clock,
          X,
          Monitor,
          RefreshCw,
          Check,
        })
      ),
    ],
    children: [
      { path: 'personal-info', component: StepPersonalInfo },
      { path: 'team-organization', component: StepTeamOrganization },
      { path: 'choose-template', component: StepChooseTemplate },
      { path: 'setup-team', component: StepTeamInvite },
      { path: 'all-set', component: StepCompletion },
      { path: '', redirectTo: 'personal-info', pathMatch: 'full' },
    ],
  },
];
