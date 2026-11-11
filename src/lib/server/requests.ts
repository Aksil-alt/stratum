import "server-only";
import { randomInt } from "node:crypto";
import { Prisma } from "@prisma/client";
import { estimatePrice } from "@/lib/pricing";
import type { CreateRequestPayload } from "@/lib/validation";
import { db } from "@/lib/server/db";
import { env } from "@/lib/server/env";
import { sendEmailsSafely } from "@/lib/server/email/send";
import { adminRequestEmail, customerRequestEmail } from "@/lib/server/email/templates";
import { HttpError } from "@/lib/server/http";

const REFERENCE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const MAX_REFERENCE_ATTEMPTS = 3;

function generateReference(date: Date): string {
  const day = date.toISOString().slice(2, 10).replaceAll("-", "");
  const suffix = Array.from({ length: 5 }, () => REFERENCE_ALPHABET[randomInt(REFERENCE_ALPHABET.length)]).join("");
  return `STR-${day}-${suffix}`;
}

function isUniqueConstraintError(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

function requestData(payload: CreateRequestPayload) {
  const common = {
    type: payload.type,
    material: payload.material,
    color: payload.color,
    quantity: payload.quantity,
  };

  if (payload.type === "FILE_PRINT") {
    const price = payload.metrics
      ? estimatePrice({
          volumeCm3: payload.metrics.volumeCm3,
          material: payload.material,
          finish: payload.finish,
          urgency: payload.urgency,
          quantity: payload.quantity,
        })
      : null;
    return {
      ...common,
      finish: payload.finish,
      urgency: payload.urgency,
      notes: payload.notes || null,
      volumeCm3: payload.metrics?.volumeCm3 ?? null,
      sizeXMm: payload.metrics?.sizeXMm ?? null,
      sizeYMm: payload.metrics?.sizeYMm ?? null,
      sizeZMm: payload.metrics?.sizeZMm ?? null,
      estimatedPriceCents: price?.totalCents ?? null,
    };
  }

  return {
    ...common,
    description: payload.description,
    objectType: payload.objectType,
    approxDimensions: payload.approxDimensions,
    budget: payload.budget,
    detailLevel: payload.detailLevel,
  };
}

function attachedFileIds(payload: CreateRequestPayload): { ids: string[]; kind: "MODEL" | "REFERENCE_IMAGE" } {
  return payload.type === "FILE_PRINT"
    ? { ids: [payload.fileId], kind: "MODEL" }
    : { ids: payload.referenceImageIds, kind: "REFERENCE_IMAGE" };
}

async function insertRequest(payload: CreateRequestPayload) {
  const files = attachedFileIds(payload);

  return db.$transaction(async (tx) => {
    const user = await tx.user.upsert({
      where: { email: payload.email.toLowerCase() },
      update: { name: payload.name, phone: payload.phone || null },
      create: { email: payload.email.toLowerCase(), name: payload.name, phone: payload.phone || null },
    });

    const request = await tx.request.create({
      data: { ...requestData(payload), reference: generateReference(new Date()), userId: user.id },
    });

    if (files.ids.length > 0) {
      const { count } = await tx.file.updateMany({
        where: { id: { in: files.ids }, kind: files.kind, requestId: null },
        data: { requestId: request.id },
      });
      if (count !== files.ids.length) {
        throw new HttpError(400, "Un ou plusieurs fichiers sont introuvables ou déjà utilisés. Merci de les envoyer à nouveau.");
      }
    }

    return tx.request.findUniqueOrThrow({
      where: { id: request.id },
      include: { user: true, files: { orderBy: { createdAt: "asc" } } },
    });
  });
}

export async function createRequest(payload: CreateRequestPayload): Promise<{ id: string; reference: string }> {
  for (let attempt = 1; ; attempt++) {
    try {
      const request = await insertRequest(payload);
      await sendEmailsSafely([adminRequestEmail(request, env.ADMIN_EMAIL), customerRequestEmail(request)]);
      return { id: request.id, reference: request.reference };
    } catch (error) {
      if (!isUniqueConstraintError(error) || attempt >= MAX_REFERENCE_ATTEMPTS) throw error;
    }
  }
}

export async function findRequestForConfirmation(id: string) {
  return db.request.findUnique({
    where: { id },
    include: { user: true, files: { orderBy: { createdAt: "asc" } } },
  });
}
