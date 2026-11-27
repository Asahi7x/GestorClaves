import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, firstValueFrom } from 'rxjs';
import { API_CONFIG } from './api.config';
import {
  ActivityDto,
  ApiError,
  ApiErrorCode,
  ChangeMasterPasswordRequest,
  CompleteRecoveryRequest,
  CreateItemRequest,
  DeleteAccountRequest,
  LogEventRequest,
  LoginRequest,
  LoginResponse,
  PreloginResponse,
  RecoveryChallengeRequest,
  RecoveryChallengeResponse,
  RecoveryPreloginResponse,
  RegisterRequest,
  RotateRecoveryRequest,
  Settings,
  UpdateItemRequest,
  VaultItemDto,
} from './api.models';
import { VaultApi } from './vault-api';

interface RefreshResponse {
  accessToken: string;
  expiresIn: number;
}

/**
 * Talks to the .NET API described in API.md. The access token lives only in
 * memory; the refresh token is an httpOnly cookie the browser sends itself.
 */
@Injectable()
export class HttpVaultApi extends VaultApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_CONFIG).baseUrl;
  private accessToken: string | null = null;

  prelogin(email: string): Promise<PreloginResponse> {
    return this.send(() => this.http.post<PreloginResponse>(this.url('/auth/prelogin'), { email }), false);
  }

  register(req: RegisterRequest): Promise<void> {
    return this.send(() => this.http.post<void>(this.url('/auth/register'), req), false);
  }

  async login(req: LoginRequest): Promise<LoginResponse> {
    const res = await this.send(
      () => this.http.post<LoginResponse>(this.url('/auth/login'), req, { withCredentials: true }),
      false,
    );
    this.accessToken = res.accessToken;
    return res;
  }

  async logout(): Promise<void> {
    try {
      await this.send(() => this.http.post<void>(this.url('/auth/logout'), {}, { withCredentials: true }), false);
    } finally {
      this.accessToken = null;
    }
  }

  recoveryPrelogin(email: string): Promise<RecoveryPreloginResponse> {
    return this.send(() => this.http.post<RecoveryPreloginResponse>(this.url('/auth/recovery/prelogin'), { email }), false);
  }

  recoveryChallenge(req: RecoveryChallengeRequest): Promise<RecoveryChallengeResponse> {
    return this.send(() => this.http.post<RecoveryChallengeResponse>(this.url('/auth/recovery/challenge'), req), false);
  }

  completeRecovery(req: CompleteRecoveryRequest): Promise<void> {
    return this.send(() => this.http.post<void>(this.url('/auth/recovery/complete'), req), false);
  }

  changeMasterPassword(req: ChangeMasterPasswordRequest): Promise<void> {
    return this.send(() => this.http.put<void>(this.url('/account/master-password'), req, this.auth()));
  }

  rotateRecovery(req: RotateRecoveryRequest): Promise<void> {
    return this.send(() => this.http.put<void>(this.url('/account/recovery'), req, this.auth()));
  }

  async deleteAccount(req: DeleteAccountRequest): Promise<void> {
    await this.send(() => this.http.post<void>(this.url('/account/delete'), req, this.auth()));
    this.accessToken = null;
  }

  getItems(): Promise<VaultItemDto[]> {
    return this.send(() => this.http.get<VaultItemDto[]>(this.url('/items'), this.auth()));
  }

  createItem(req: CreateItemRequest): Promise<VaultItemDto> {
    return this.send(() => this.http.post<VaultItemDto>(this.url('/items'), req, this.auth()));
  }

  updateItem(id: string, req: UpdateItemRequest): Promise<VaultItemDto> {
    return this.send(() => this.http.put<VaultItemDto>(this.url(`/items/${encodeURIComponent(id)}`), req, this.auth()));
  }

  deleteItem(id: string): Promise<void> {
    return this.send(() => this.http.delete<void>(this.url(`/items/${encodeURIComponent(id)}`), this.auth()));
  }

  getActivity(): Promise<ActivityDto[]> {
    return this.send(() => this.http.get<ActivityDto[]>(this.url('/activity'), this.auth()));
  }

  logEvent(req: LogEventRequest): Promise<void> {
    return this.send(() => this.http.post<void>(this.url('/activity'), req, this.auth()));
  }

  getSettings(): Promise<Settings> {
    return this.send(() => this.http.get<Settings>(this.url('/settings'), this.auth()));
  }

  updateSettings(settings: Settings): Promise<Settings> {
    return this.send(() => this.http.put<Settings>(this.url('/settings'), settings, this.auth()));
  }

  private url(path: string): string {
    return `${this.base}${path}`;
  }

  private auth(): { headers: HttpHeaders } {
    return { headers: new HttpHeaders(this.accessToken ? { Authorization: `Bearer ${this.accessToken}` } : {}) };
  }

  /** Runs a request; on 401 refreshes the access token once and retries. */
  private async send<T>(request: () => Observable<T>, authenticated = true): Promise<T> {
    try {
      return await firstValueFrom(request());
    } catch (err) {
      if (authenticated && err instanceof HttpErrorResponse && err.status === 401 && (await this.refresh())) {
        try {
          return await firstValueFrom(request());
        } catch (retryErr) {
          throw toApiError(retryErr);
        }
      }
      throw toApiError(err);
    }
  }

  private async refresh(): Promise<boolean> {
    try {
      const res = await firstValueFrom(
        this.http.post<RefreshResponse>(this.url('/auth/refresh'), {}, { withCredentials: true }),
      );
      this.accessToken = res.accessToken;
      return true;
    } catch {
      this.accessToken = null;
      return false;
    }
  }
}

const KNOWN_CODES: ApiErrorCode[] = ['invalid_credentials', 'email_taken', 'invalid_recovery', 'conflict', 'not_found'];

/** Maps ProblemDetails (with a `code` extension) and status codes onto ApiError. */
function toApiError(err: unknown): ApiError {
  if (!(err instanceof HttpErrorResponse)) return new ApiError('unknown');
  const body = err.error as { code?: string; detail?: string } | null;
  const code = body?.code as ApiErrorCode | undefined;
  if (code && KNOWN_CODES.includes(code)) return new ApiError(code, body?.detail);
  switch (err.status) {
    case 0:
      return new ApiError('network');
    case 401:
      return new ApiError('unauthorized');
    case 404:
      return new ApiError('not_found');
    case 409:
      return new ApiError('conflict');
    case 429:
      return new ApiError('rate_limited');
    default:
      return new ApiError('unknown', body?.detail);
  }
}
