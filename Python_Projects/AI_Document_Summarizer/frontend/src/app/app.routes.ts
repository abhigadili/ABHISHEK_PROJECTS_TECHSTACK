import { Routes } from '@angular/router';

import { authGuard, guestGuard } from './core/guards/auth.guard';

/** Every feature page is lazy-loaded (loadComponent): its code is only downloaded when the route is first visited. */
export const routes: Routes = [
  { path: 'login', canActivate: [guestGuard], loadComponent: () => import('./features/authentication/login.component').then((m) => m.LoginComponent) },
  { path: 'register', canActivate: [guestGuard], loadComponent: () => import('./features/authentication/register.component').then((m) => m.RegisterComponent) },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layouts/main-layout/main-layout.component').then((m) => m.MainLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', title: 'Dashboard', loadComponent: () => import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent) },
      { path: 'upload', title: 'Upload', loadComponent: () => import('./features/document-upload/document-upload.component').then((m) => m.DocumentUploadComponent) },
      { path: 'documents/:id', title: 'Document preview', loadComponent: () => import('./features/document-preview/document-preview.component').then((m) => m.DocumentPreviewComponent) },
      { path: 'documents/:id/summarize', title: 'Summarize', loadComponent: () => import('./features/summarization/summarization.component').then((m) => m.SummarizationComponent) },
      { path: 'summaries/:id', title: 'Summary', loadComponent: () => import('./features/summary-result/summary-result.component').then((m) => m.SummaryResultComponent) },
      { path: 'history', title: 'History', loadComponent: () => import('./features/document-history/document-history.component').then((m) => m.DocumentHistoryComponent) },
      { path: 'settings', title: 'Settings', loadComponent: () => import('./features/settings/settings.component').then((m) => m.SettingsComponent) },
    ],
  },
  { path: '**', redirectTo: '' },
];
