import { NextResponse } from "next/server";
import { env } from "@/lib/server/env";
import { handleRouteError, HttpError } from "@/lib/server/http";
import { parseFileKind, storeLocalUpload } from "@/lib/server/uploads";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    if (env.NEXT_PUBLIC_STORAGE_DRIVER !== "local") {
      throw new HttpError(404, "Envoi direct désactivé : le stockage distant est utilisé.");
    }

    const formData = await request.formData().catch(() => {
      throw new HttpError(400, "Formulaire d'envoi invalide.");
    });
    const file = formData.get("file");
    if (!(file instanceof File)) {
      throw new HttpError(400, "Aucun fichier reçu.");
    }

    const uploaded = await storeLocalUpload(parseFileKind(formData.get("kind")), file);
    return NextResponse.json(uploaded, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
