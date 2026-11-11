import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { IMAGE_MIME_TYPES, MODEL_MIME_TYPE, maxSizeFor } from "@/lib/files";
import { env } from "@/lib/server/env";
import { handleRouteError, HttpError, readJson } from "@/lib/server/http";
import { parseFileKind } from "@/lib/server/uploads";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    if (env.NEXT_PUBLIC_STORAGE_DRIVER !== "blob") {
      throw new HttpError(404, "Stockage distant désactivé.");
    }

    const body = (await readJson(request)) as HandleUploadBody;
    const result = await handleUpload({
      body,
      request,
      token: env.BLOB_READ_WRITE_TOKEN,
      onBeforeGenerateToken: async (_pathname, clientPayload) => {
        const kind = parseFileKind(clientPayload);
        return {
          addRandomSuffix: true,
          maximumSizeInBytes: maxSizeFor(kind),
          allowedContentTypes: kind === "MODEL" ? [MODEL_MIME_TYPE] : [...new Set(Object.values(IMAGE_MIME_TYPES))],
        };
      },
      onUploadCompleted: async () => {},
    });

    return NextResponse.json(result);
  } catch (error) {
    return handleRouteError(error);
  }
}
