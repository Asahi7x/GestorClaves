# GestorClaves · Contrato de la API

Contrato entre el frontend Angular (`FRONTEND/GestorClaves.Web`) y el backend .NET (`SERVER/`).
El frontend ya lo implementa en `src/app/core/api/http-vault-api.ts`; para conectarlo, cambia
`mode: 'demo'` por `mode: 'http'` en `src/app/core/api/api.config.ts` y ajusta `baseUrl`.

Los tipos exactos están en `src/app/core/api/api.models.ts`. Este documento es su versión para el backend.

---

## 1. Principio: conocimiento cero

El servidor **nunca** recibe la contraseña maestra, la clave de la bóveda ni datos de credenciales en claro.

```
contraseña maestra ──Argon2id(salt, params)──▶ master key        (solo en el navegador)
master key ──HKDF-SHA256 "gestorclaves/v1/enc"──▶ wrapping key    (solo en el navegador)
master key ──HKDF-SHA256 "gestorclaves/v1/auth"─▶ authHash        ──▶ se envía al servidor
vault key (32 bytes aleatorios) ──AES-256-GCM(wrapping key)──▶ protectedVaultKey ──▶ servidor
cada credencial ──AES-256-GCM(vault key, AAD = id)──▶ data (cipher string) ──▶ servidor
```

El código de recuperación sigue el mismo camino con su propio salt y envuelve **otra copia** de la vault key.

Consecuencias para el backend:

- El servidor **no puede** buscar, filtrar ni ordenar por servicio o usuario: todo eso va cifrado en `data`.
- La salud de las contraseñas (débiles, reutilizadas, antiguas) se calcula en el navegador.
- `authHash` es un secreto: **vuelve a hashearlo** antes de guardarlo (ver §3). Nunca lo guardes tal cual ni lo escribas en logs.
- Los cipher strings tienen el formato `1.<iv base64>.<ciphertext base64>`. Para el servidor son texto opaco: guárdalos sin tocarlos.

---

## 2. Convenciones

- Base: `https://<host>/api`. Todo JSON en `camelCase`. Fechas en ISO 8601 UTC (`DateTimeOffset`).
- Autenticación: `Authorization: Bearer <accessToken>` (JWT de vida corta, ~15 min).
- Refresh token: cookie `httpOnly`, `Secure`, `SameSite=Strict`, con rotación en cada `/auth/refresh`.
  El frontend envía `withCredentials` en `login`, `refresh` y `logout`.
- CORS: solo el origen del frontend, con `AllowCredentials`.
- Errores: `ProblemDetails` (RFC 9457) con una extensión `code`:

```json
{ "type": "about:blank", "title": "Conflict", "status": 409, "code": "conflict", "detail": "Revision mismatch" }
```

| `code` | HTTP | Cuándo |
|---|---|---|
| `invalid_credentials` | 401 | `authHash` incorrecto en login, cambio de contraseña, rotación o borrado |
| `email_taken` | 409 | Registro con un correo ya usado |
| `invalid_recovery` | 401 | Código de recuperación o `recoveryToken` inválido |
| `conflict` | 409 | `revision` desactualizada en `PUT /items/{id}`, o `id` repetido en `POST /items` |
| `not_found` | 404 | La credencial no existe (o no es del usuario) |
| — | 401 | Token ausente o vencido: el frontend llama a `/auth/refresh` y reintenta una vez |
| — | 429 | Límite de intentos (el frontend muestra «espera un minuto») |

---

## 3. Seguridad que el backend debe cumplir

1. **Re-hash del authHash**: `verifier = PBKDF2-SHA256(authHash, serverSalt, ≥ 600 000 iteraciones)` o Argon2id.
   Guarda `serverSalt` + `verifier`. Compara en tiempo constante (`CryptographicOperations.FixedTimeEquals`).
2. **Prelogin sin enumeración**: para correos que no existen, devuelve parámetros KDF **falsos pero estables**
   (por ejemplo, salt = primeros 16 bytes de `HMAC-SHA256(secretoDelServidor, email.ToLowerInvariant())`).
3. **Rate limiting** en `/auth/*` (por IP y por correo) y bloqueo progresivo tras intentos fallidos.
4. Registra `login_failed` en la actividad del usuario cuando el correo existe.
5. `recoveryToken`: aleatorio, de un solo uso, vence en 10 minutos.
6. Nunca registres en logs los cuerpos de `/auth/*` ni `/account/*`.
7. Cada consulta de `/items` y `/activity` se filtra por el `userId` del token: jamás por un id enviado por el cliente.

---

## 4. Modelos

```ts
KdfParams      { algorithm: "argon2id", memoryKiB: number, iterations: number, parallelism: number, salt: string /* base64, 16 bytes */ }
RecoveryKeys   { kdf: KdfParams, authHash: string, protectedVaultKey: string }
Settings       { autoLockMinutes: number /* 1|5|15|30|60 */, clipboardClearSeconds: number /* 15|30|60|90 */ }
VaultItemDto   { id: string /* UUID generado por el cliente */, revision: number, data: string, createdAt: string, updatedAt: string }
ActivityDto    { id: string, type: ActivityType, itemId: string | null, at: string, device: string }
ActivityType   = "login" | "login_failed" | "item_created" | "item_updated" | "item_deleted"
               | "password_copied" | "password_revealed" | "master_password_changed"
               | "recovery_code_rotated" | "account_recovered"
```

`device` lo deriva el servidor del `User-Agent` (p. ej. «Chrome en Windows»).

---

## 5. Endpoints

### Autenticación (sin token)

| Método | Ruta | Cuerpo | Respuesta |
|---|---|---|---|
| POST | `/auth/prelogin` | `{ email }` | `200 { kdf: KdfParams }` |
| POST | `/auth/register` | `{ email, kdf, authHash, protectedVaultKey, recovery: RecoveryKeys }` | `201` · `409 email_taken` |
| POST | `/auth/login` | `{ email, authHash }` | `200 { accessToken, expiresIn, protectedVaultKey, kdf, settings }` + cookie refresh · `401 invalid_credentials` |
| POST | `/auth/refresh` | — (cookie) | `200 { accessToken, expiresIn }` + cookie rotada · `401` |
| POST | `/auth/logout` | — (cookie) | `204`, revoca el refresh token |
| POST | `/auth/recovery/prelogin` | `{ email }` | `200 { kdf }` (KDF del código de recuperación; falsos si no existe) |
| POST | `/auth/recovery/challenge` | `{ email, recoveryAuthHash }` | `200 { recoveryToken, protectedVaultKey }` (la copia envuelta con el código) · `401 invalid_recovery` |
| POST | `/auth/recovery/complete` | `{ recoveryToken, kdf, authHash, protectedVaultKey, recovery: RecoveryKeys }` | `204`. Reemplaza credenciales **y** el código (el usado queda inválido). Revoca todas las sesiones. Registra `account_recovered`. |

### Cuenta (con token)

| Método | Ruta | Cuerpo | Respuesta |
|---|---|---|---|
| PUT | `/account/master-password` | `{ currentAuthHash, kdf, authHash, protectedVaultKey }` | `204` · `401 invalid_credentials`. Revoca las demás sesiones. Registra `master_password_changed`. |
| PUT | `/account/recovery` | `{ authHash, recovery: RecoveryKeys }` | `204` · `401 invalid_credentials`. Registra `recovery_code_rotated`. |
| POST | `/account/delete` | `{ authHash }` | `204` · `401 invalid_credentials`. Borra usuario, ítems, actividad y sesiones. |

### Bóveda (con token)

| Método | Ruta | Cuerpo | Respuesta |
|---|---|---|---|
| GET | `/items` | — | `200 VaultItemDto[]` |
| POST | `/items` | `{ id, data }` | `201 VaultItemDto` (`revision = 1`) · `409 conflict` si el id ya existe. Registra `item_created`. |
| PUT | `/items/{id}` | `{ data, revision }` | `200 VaultItemDto` (`revision + 1`) · `409 conflict` si `revision` no coincide · `404`. Registra `item_updated`. |
| DELETE | `/items/{id}` | — | `204` · `404`. Registra `item_deleted`. |

### Actividad y ajustes (con token)

| Método | Ruta | Cuerpo | Respuesta |
|---|---|---|---|
| GET | `/activity` | — | `200 ActivityDto[]`, más recientes primero (sugerido: últimos 200) |
| POST | `/activity` | `{ type: "password_copied" \| "password_revealed", itemId }` | `204`. Solo estos dos tipos vienen del cliente; los demás los registra el servidor. |
| GET | `/settings` | — | `200 Settings` |
| PUT | `/settings` | `Settings` | `200 Settings` (valida que los valores estén en las listas permitidas) |

---

## 6. Sugerencia de estructura (.NET + CQRS + MediatR)

```
GestorClaves.Api            Minimal APIs o controllers, ProblemDetails, auth JWT, rate limiting, CORS
GestorClaves.Application    Commands/Queries + handlers + validadores (FluentValidation)
  Auth/      PreloginQuery, RegisterCommand, LoginCommand, RefreshCommand, LogoutCommand,
             RecoveryPreloginQuery, RecoveryChallengeCommand, CompleteRecoveryCommand
  Account/   ChangeMasterPasswordCommand, RotateRecoveryCommand, DeleteAccountCommand
  Vault/     GetItemsQuery, CreateItemCommand, UpdateItemCommand, DeleteItemCommand
  Activity/  GetActivityQuery, LogEventCommand
  Settings/  GetSettingsQuery, UpdateSettingsCommand
  Behaviors/ ValidationBehavior, TransactionBehavior (SaveChanges al final de cada command)
GestorClaves.Domain         User, VaultItem (Id, UserId, Revision, Data, CreatedAt, UpdatedAt), ActivityEvent, RefreshToken
GestorClaves.Infrastructure EF Core (DbContext = Unit of Work), hashing del verifier, emisión de JWT
```

Notas:

- `VaultItem.Revision` como token de concurrencia (`IsConcurrencyToken()`), para que el `409` salga solo.
- La actividad de cambios (`item_*`, `master_password_changed`…) se puede emitir desde los handlers o con un
  domain event + handler, dentro de la misma transacción.
- Tabla `Users`: `Email` (único, normalizado), `Kdf*`, `VerifierSalt`, `Verifier`, `ProtectedVaultKey`,
  `RecoveryKdf*`, `RecoveryVerifierSalt`, `RecoveryVerifier`, `RecoveryProtectedVaultKey`, `AutoLockMinutes`,
  `ClipboardClearSeconds`.
