/** Mensajes seguros al usuario según código HTTP (sin filtrar detalle del backend). */
export function getSafeHttpMessage(
  status: number,
  serverMessage?: string,
): string {
  switch (status) {
    case 401:
      return "Correo o contraseña incorrectos.";
    case 403:
      return "No tienes permiso para realizar esta acción.";
    case 404:
      return "El recurso solicitado no existe.";
    case 429:
      return "Demasiados intentos. Espera un momento e intenta de nuevo.";
    default:
      if (status >= 500) {
        return "Error del servidor. Intenta de nuevo más tarde.";
      }
      return serverMessage && !looksLikeInternalError(serverMessage)
        ? serverMessage
        : `Error ${status}`;
  }
}

function looksLikeInternalError(message: string): boolean {
  const lower = message.toLowerCase();
  return (
    lower.includes("stack") ||
    lower.includes("exception") ||
    lower.includes("sql") ||
    lower.includes("trace")
  );
}
