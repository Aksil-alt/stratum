import { NextResponse } from "next/server";
import { contactMessageSchema } from "@/lib/validation";
import { db } from "@/lib/server/db";
import { env } from "@/lib/server/env";
import { sendEmailsSafely } from "@/lib/server/email/send";
import { adminContactEmail } from "@/lib/server/email/templates";
import { handleRouteError, readJson } from "@/lib/server/http";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const message = contactMessageSchema.parse(await readJson(request));
    await db.contactMessage.create({
      data: { name: message.name, email: message.email.toLowerCase(), subject: message.subject, message: message.message },
    });
    await sendEmailsSafely([adminContactEmail(message, env.ADMIN_EMAIL)]);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
