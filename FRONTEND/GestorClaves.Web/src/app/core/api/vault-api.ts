import {
  ActivityDto,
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

/**
 * Everything the web app needs from the backend. Two implementations:
 * `HttpVaultApi` (the real .NET API) and `DemoVaultApi` (a local stand-in).
 * Pick one in `api.config.ts`. Every method rejects with `ApiError`.
 */
export abstract class VaultApi {
  abstract prelogin(email: string): Promise<PreloginResponse>;
  abstract register(req: RegisterRequest): Promise<void>;
  abstract login(req: LoginRequest): Promise<LoginResponse>;
  abstract logout(): Promise<void>;

  abstract recoveryPrelogin(email: string): Promise<RecoveryPreloginResponse>;
  abstract recoveryChallenge(req: RecoveryChallengeRequest): Promise<RecoveryChallengeResponse>;
  abstract completeRecovery(req: CompleteRecoveryRequest): Promise<void>;

  abstract changeMasterPassword(req: ChangeMasterPasswordRequest): Promise<void>;
  abstract rotateRecovery(req: RotateRecoveryRequest): Promise<void>;
  abstract deleteAccount(req: DeleteAccountRequest): Promise<void>;

  abstract getItems(): Promise<VaultItemDto[]>;
  abstract createItem(req: CreateItemRequest): Promise<VaultItemDto>;
  abstract updateItem(id: string, req: UpdateItemRequest): Promise<VaultItemDto>;
  abstract deleteItem(id: string): Promise<void>;

  abstract getActivity(): Promise<ActivityDto[]>;
  abstract logEvent(req: LogEventRequest): Promise<void>;

  abstract getSettings(): Promise<Settings>;
  abstract updateSettings(settings: Settings): Promise<Settings>;
}
