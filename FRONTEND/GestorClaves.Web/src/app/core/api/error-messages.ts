import { ApiError } from './api.models';

/** User-facing Spanish text for every failure: what went wrong and what to do next. */
export function errorMessage(err: unknown): string {
  if (!(err instanceof ApiError)) return 'Algo salió mal. Vuelve a intentarlo.';
  switch (err.code) {
    case 'invalid_credentials':
      return 'El correo o la contraseña maestra no coinciden. Revisa las mayúsculas y vuelve a intentarlo.';
    case 'email_taken':
      return 'Ya existe una cuenta con ese correo. Desbloquéala o usa otro correo.';
    case 'invalid_recovery':
      return 'El código de recuperación no es válido para ese correo. Revisa que esté completo.';
    case 'conflict':
      return 'Esta credencial cambió en otro dispositivo. Recarga la bóveda y vuelve a editarla.';
    case 'not_found':
      return 'Ya no existe. Puede que la hayas eliminado en otro dispositivo.';
    case 'unauthorized':
      return 'Tu sesión terminó. Desbloquea la bóveda otra vez.';
    case 'rate_limited':
      return 'Demasiados intentos. Espera un minuto antes de volver a probar.';
    case 'network':
      return 'No hay conexión con el servidor. Revisa tu internet y vuelve a intentarlo.';
    default:
      return err.message && err.message !== 'unknown' ? err.message : 'Algo salió mal. Vuelve a intentarlo.';
  }
}
