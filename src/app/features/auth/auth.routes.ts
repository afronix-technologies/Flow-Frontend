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
  Loader2,
  X,
} from 'lucide-angular';
import { AuthLayout } from './auth-layout/auth-layout';
import { LoginPage } from './login-page/login-page';
import { ForgotPasswordPage } from './forgot-password-page/forgot-password-page';
import { AuthCallbackPage } from './auth-callback-page/auth-callback-page';
import { provideLucideIcons } from '@shared/icons/lucide.config';

export const AUTH_ROUTES: Routes = [
  {
    path: '',
    component: AuthLayout,
    providers: [importProvidersFrom(provideLucideIcons())],
    children: [
      {
        path: 'welcome',
        loadComponent: () => import('./welcome-page/welcome-page').then((m) => m.WelcomePage),
      },
      { path: 'login', component: LoginPage },
      { path: 'forgot-password', component: ForgotPasswordPage },
      {
        path: 'reset-password',
        loadComponent: () =>
          import('./reset-password-page/reset-password-page').then((m) => m.ResetPasswordPage),
      },
      {
        path: 'create-account',
        loadComponent: () =>
          import('./create-account-page/create-account-page').then((m) => m.CreateAccountPage),
      },
      {
        path: 'join-team',
        loadComponent: () => import('./join-team-page/join-team-page').then((m) => m.JoinTeamPage),
      },
      {
        path: 'accept-invite',
        loadComponent: () =>
          import('./accept-invite-page/accept-invite-page').then((m) => m.AcceptInvitePage),
      },
      {
        path: 'verify-email',
        loadComponent: () =>
          import('./verify-email-page/verify-email-page').then((m) => m.VerifyEmailPage),
      },
      {
        path: 'callback',
        loadComponent: () =>
          import('./auth-callback-page/auth-callback-page').then((m) => m.AuthCallbackPage),
      },
      { path: '', redirectTo: 'welcome', pathMatch: 'full' },
    ],
  },
];
