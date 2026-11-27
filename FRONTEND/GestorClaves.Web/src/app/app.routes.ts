import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { Login } from './core/auth/login/login';
import { SessionService } from './core/auth/session.service';

const unlocked = () => inject(SessionService).unlocked() || inject(Router).createUrlTree(['/']);
const lockedOnly = () => !inject(SessionService).unlocked() || inject(Router).createUrlTree(['/boveda']);

export const routes: Routes = [
  { path: '', pathMatch: 'full', component: Login, canActivate: [lockedOnly], title: 'Desbloquear · GestorClaves' },
  {
    path: 'registro',
    canActivate: [lockedOnly],
    title: 'Crear cuenta · GestorClaves',
    loadComponent: () => import('./core/auth/register/register').then((m) => m.Register),
  },
  {
    path: 'recuperar',
    canActivate: [lockedOnly],
    title: 'Recuperar acceso · GestorClaves',
    loadComponent: () => import('./core/auth/recover/recover').then((m) => m.Recover),
  },
  {
    path: '',
    canActivate: [unlocked],
    loadComponent: () => import('./layout/app-shell/app-shell').then((m) => m.AppShell),
    children: [
      { path: 'boveda', title: 'Bóveda · GestorClaves', loadComponent: () => import('./modules/vault/vault-page').then((m) => m.VaultPage) },
      { path: 'salud', title: 'Salud · GestorClaves', loadComponent: () => import('./modules/security-health/health-page').then((m) => m.HealthPage) },
      { path: 'generador', title: 'Generador · GestorClaves', loadComponent: () => import('./modules/generator/generator-page').then((m) => m.GeneratorPage) },
      { path: 'actividad', title: 'Actividad · GestorClaves', loadComponent: () => import('./modules/audit/activity-page').then((m) => m.ActivityPage) },
      { path: 'ajustes', title: 'Ajustes · GestorClaves', loadComponent: () => import('./modules/settings/settings-page').then((m) => m.SettingsPage) },
    ],
  },
  { path: '**', redirectTo: '' },
];
