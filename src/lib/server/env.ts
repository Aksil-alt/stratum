import "server-only";
import { z } from "zod";

const envSchema = z.object({
  NEXT_PUBLIC_STORAGE_DRIVER: z.enum(["local", "blob"]).default("local"),
  UPLOAD_DIR: z.string().min(1).default("storage/uploads"),
  BLOB_READ_WRITE_TOKEN: z.string().min(1).optional(),
  RESEND_API_KEY: z.string().min(1).optional(),
  EMAIL_FROM: z.string().min(1).default("Stratum <onboarding@resend.dev>"),
  ADMIN_EMAIL: z.email().default("admin@stratum.example"),
});

const definedVariables = Object.fromEntries(
  Object.entries(process.env).filter(([, value]) => value !== undefined && value.trim() !== ""),
);

const parsed = envSchema.safeParse(definedVariables);

if (!parsed.success) {
  throw new Error(`Configuration invalide : ${z.prettifyError(parsed.error)}`);
}

if (parsed.data.NEXT_PUBLIC_STORAGE_DRIVER === "blob" && !parsed.data.BLOB_READ_WRITE_TOKEN) {
  throw new Error("BLOB_READ_WRITE_TOKEN est requis lorsque NEXT_PUBLIC_STORAGE_DRIVER=blob.");
}

export const env = parsed.data;

/** Sans clé Resend, les emails sont seulement affichés dans la console du serveur. */
export const emailEnabled = Boolean(env.RESEND_API_KEY);
