export class ApiRequestError extends Error {
  constructor(
    message: string,
    readonly fieldErrors: Record<string, string[]> = {},
  ) {
    super(message);
  }
}

export const NETWORK_ERROR = "Impossible de joindre le serveur. Vérifiez votre connexion et réessayez.";

type ErrorBody = { error?: unknown; fieldErrors?: unknown };

export function toApiError(status: number, body: unknown): ApiRequestError {
  const { error, fieldErrors } = (typeof body === "object" && body !== null ? body : {}) as ErrorBody;
  const message = typeof error === "string" ? error : `Erreur inattendue (code ${status}).`;
  const fields =
    typeof fieldErrors === "object" && fieldErrors !== null ? (fieldErrors as Record<string, string[]>) : {};
  return new ApiRequestError(message, fields);
}

export async function postJson<T>(url: string, body: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiRequestError(NETWORK_ERROR);
  }

  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    throw toApiError(response.status, data);
  }
  return data as T;
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Une erreur inattendue est survenue.";
}
