import { Routes } from '@angular/router';
import { importProvidersFrom } from '@angular/core';
import { LucideAngularModule, Building2, Users, ArrowRight, Info } from 'lucide-angular';
import { AuthLayout } from './auth-layout/auth-layout';
import { LoginPage } from './login-page/login-page';
import { SignupPage } from './signup-page/signup-page';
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
      { path: 'signup', component: SignupPage },
      { path: 'forgot-password', component: ForgotPasswordPage },
      {
        path: 'create-account',
        loadComponent: () =>
          import('./create-account-page/create-account-page').then((m) => m.CreateAccountPage),
        providers: [importProvidersFrom(LucideAngularModule.pick({ Building2, Info }))],
      },
      { path: '', redirectTo: 'welcome', pathMatch: 'full' },
    ],
  },
];
