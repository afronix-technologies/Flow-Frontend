import { Routes } from '@angular/router';
import { importProvidersFrom } from '@angular/core';
import {
  LucideAngularModule,
  Building2,
  Users,
  ArrowRight,
  Info,
  Briefcase,
  Lamp,
  Monitor,
  FileText,
  Headset,
  ShieldCheck,
  Lock,
} from 'lucide-angular';
import { AuthLayout } from './auth-layout/auth-layout';
import { LoginPage } from './login-page/login-page';
import { ForgotPasswordPage } from './forgot-password-page/forgot-password-page';

export const AUTH_ROUTES: Routes = [
  {
    path: '',
    component: AuthLayout,
    children: [
      {
        path: 'welcome',
        loadComponent: () => import('./welcome-page/welcome-page').then((m) => m.WelcomePage),
        providers: [
          importProvidersFrom(LucideAngularModule.pick({ Building2, Users, ArrowRight })),
        ],
      },
      { path: 'login', component: LoginPage },
      { path: 'forgot-password', component: ForgotPasswordPage },
      {
        path: 'create-account',
        loadComponent: () =>
          import('./create-account-page/create-account-page').then((m) => m.CreateAccountPage),
        providers: [importProvidersFrom(LucideAngularModule.pick({ Building2, Info }))],
      },
      {
        path: 'join-team',
        loadComponent: () => import('./join-team-page/join-team-page').then((m) => m.JoinTeamPage),
        providers: [
          importProvidersFrom(
            LucideAngularModule.pick({
              Briefcase,
              Lamp,
              Monitor,
              FileText,
              Headset,
              ShieldCheck,
              Lock,
            })
          ),
        ],
      },
      { path: '', redirectTo: 'welcome', pathMatch: 'full' },
    ],
  },
];
