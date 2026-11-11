import { NextResponse } from "next/server";
import { db } from "@/lib/server/db";
import { handleRouteError, HttpError } from "@/lib/server/http";
import { openLocalFile } from "@/lib/server/storage";

export const runtime = "nodejs";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const file = await db.file.findUnique({ where: { id } });
    if (!file) {
      throw new HttpError(404, "Fichier introuvable.");
    }
    if (file.url) {
      return NextResponse.redirect(file.url);
    }

    const { stream, size } = await openLocalFile(file.storageKey);
    const disposition = file.kind === "REFERENCE_IMAGE" ? "inline" : "attachment";

    return new Response(stream, {
      headers: {
        "Content-Type": file.mimeType,
        "Content-Length": String(size),
        "Content-Disposition": `${disposition}; filename*=UTF-8''${encodeURIComponent(file.originalName)}`,
        "Cache-Control": "private, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
