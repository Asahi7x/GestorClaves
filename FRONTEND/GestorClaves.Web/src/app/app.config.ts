import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideRouter, withComponentInputBinding } from '@angular/router';

import { routes } from './app.routes';
import { API_CONFIG_VALUE } from './core/api/api.config';
import { DemoVaultApi } from './core/api/demo-vault-api';
import { HttpVaultApi } from './core/api/http-vault-api';
import { VaultApi } from './core/api/vault-api';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withFetch()),
    { provide: VaultApi, useClass: API_CONFIG_VALUE.mode === 'http' ? HttpVaultApi : DemoVaultApi },
  ],
};
