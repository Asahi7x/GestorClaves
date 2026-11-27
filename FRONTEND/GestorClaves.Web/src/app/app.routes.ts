import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { Login } from './core/auth/login/login';
import { VaultStore } from './core/vault/vault.store';

const unlocked = () => inject(VaultStore).unlocked() || inject(Router).createUrlTree(['/']);

export const routes: Routes = [
  { path: '', component: Login, title: 'Desbloquear · GestorClaves' },
  {
    path: 'boveda',
    canActivate: [unlocked],
    title: 'Bóveda · GestorClaves',
    loadComponent: () => import('./modules/vault/vault-page').then((m) => m.VaultPage),
  },
  { path: '**', redirectTo: '' },
];
