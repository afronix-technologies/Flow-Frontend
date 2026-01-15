import { Routes } from '@angular/router';
import { OnboardingLayout } from './onboarding-layout/onboarding-layout';
import { StepPersonalInfo } from './steps/step-personal-info/step-personal-info';
import { StepWorkspace } from './steps/step-workspace/step-workspace';
import { StepTeamInvite } from './steps/step-team-invite/step-team-invite';

export const ONBOARDING_ROUTES: Routes = [
  {
    path: '',
    component: OnboardingLayout,
    children: [
      { path: 'personal-info', component: StepPersonalInfo },
      { path: 'workspace', component: StepWorkspace },
      { path: 'team-invite', component: StepTeamInvite },
      { path: '', redirectTo: 'welcome', pathMatch: 'full' },
    ],
  },
];
