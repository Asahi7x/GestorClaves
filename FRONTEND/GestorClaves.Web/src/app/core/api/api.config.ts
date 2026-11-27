import { InjectionToken } from '@angular/core';

export interface ApiConfig {
  /**
   * `demo`: everything runs in this browser (localStorage stands in for the
   * server; it still only ever sees ciphertext).
   * `http`: talks to the .NET API at `baseUrl`.
   */
  mode: 'demo' | 'http';
  baseUrl: string;
}

/** Switch `mode` to 'http' once the backend is running. */
export const API_CONFIG_VALUE: ApiConfig = {
  mode: 'demo',
  baseUrl: 'https://localhost:5001/api',
};

export const API_CONFIG = new InjectionToken<ApiConfig>('API_CONFIG', {
  providedIn: 'root',
  factory: () => API_CONFIG_VALUE,
});
