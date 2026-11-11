import { NextResponse } from "next/server";
import { z } from "zod";
import { FILE_KINDS } from "@/lib/files";
import { env } from "@/lib/server/env";
import { handleRouteError, HttpError, readJson } from "@/lib/server/http";
import { registerBlobUpload } from "@/lib/server/uploads";

export const runtime = "nodejs";

const registerSchema = z.object({
  kind: z.enum(FILE_KINDS),
  url: z.url(),
  pathname: z.string().min(1).max(500),
  originalName: z.string().min(1).max(255),
});

export async function POST(request: Request) {
  try {
    if (env.NEXT_PUBLIC_STORAGE_DRIVER !== "blob") {
      throw new HttpError(404, "Stockage distant désactivé.");
    }
    const input = registerSchema.parse(await readJson(request));
    const uploaded = await registerBlobUpload(input);
    return NextResponse.json(uploaded, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
