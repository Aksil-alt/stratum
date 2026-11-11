import { NextResponse } from "next/server";
import { createRequestSchema } from "@/lib/validation";
import { handleRouteError, readJson } from "@/lib/server/http";
import { createRequest } from "@/lib/server/requests";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const payload = createRequestSchema.parse(await readJson(request));
    const created = await createRequest(payload);
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
