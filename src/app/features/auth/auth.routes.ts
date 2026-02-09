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
  Mail,
  Check,
  RefreshCw,
  Eye,
  EyeOff,
  X,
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
        providers: [
          importProvidersFrom(LucideAngularModule.pick({ Building2, Info, Eye, EyeOff, Check, X })),
        ],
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
            }),
          ),
        ],
      },
      {
        path: 'accept-invite',
        loadComponent: () =>
          import('./accept-invite-page/accept-invite-page').then((m) => m.AcceptInvitePage),
        providers: [
          importProvidersFrom(
            LucideAngularModule.pick({
              Mail,
              Check,
              X,
              Eye,
              EyeOff,
            }),
          ),
        ],
      },
      {
        path: 'verify-email',
        loadComponent: () =>
          import('./verify-email-page/verify-email-page').then((m) => m.VerifyEmailPage),
        providers: [
          importProvidersFrom(LucideAngularModule.pick({ Mail, Check, RefreshCw, ShieldCheck })),
        ],
      },
      { path: '', redirectTo: 'welcome', pathMatch: 'full' },
    ],
  },
];
