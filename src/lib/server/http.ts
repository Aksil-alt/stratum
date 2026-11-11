import "server-only";
import { NextResponse } from "next/server";
import { z } from "zod";

export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export type ApiErrorBody = { error: string; fieldErrors?: Record<string, string[]> };

export function handleRouteError(error: unknown): NextResponse<ApiErrorBody> {
  if (error instanceof HttpError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  if (error instanceof z.ZodError) {
    const { fieldErrors } = z.flattenError(error);
    return NextResponse.json(
      { error: "Certains champs sont invalides.", fieldErrors: fieldErrors as Record<string, string[]> },
      { status: 422 },
    );
  }
  console.error(error);
  return NextResponse.json({ error: "Une erreur interne est survenue. Veuillez réessayer." }, { status: 500 });
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new HttpError(400, "Corps de requête JSON invalide.");
  }
}
