import "server-only";
import { FILE_KINDS, mimeTypeFor, validateFileMeta, type FileKind } from "@/lib/files";
import type { UploadedFileInfo } from "@/lib/upload-types";
import { db } from "@/lib/server/db";
import { hasValidSignature, SIGNATURE_BYTES } from "@/lib/server/file-signature";
import { HttpError } from "@/lib/server/http";
import { saveLocalFile } from "@/lib/server/storage";

const BLOB_HOST_SUFFIX = ".public.blob.vercel-storage.com";

export function parseFileKind(value: unknown): FileKind {
  if (typeof value === "string" && (FILE_KINDS as ReadonlyArray<string>).includes(value)) {
    return value as FileKind;
  }
  throw new HttpError(400, "Type de fichier inconnu.");
}

function assertValidMeta(kind: FileKind, fileName: string, sizeBytes: number): void {
  const error = validateFileMeta(kind, fileName, sizeBytes);
  if (error) throw new HttpError(400, error);
}

function assertValidSignature(kind: FileKind, fileName: string, head: Uint8Array, sizeBytes: number): void {
  if (!hasValidSignature(kind, fileName, head, sizeBytes)) {
    throw new HttpError(400, "Le contenu du fichier ne correspond pas à son extension ou le fichier est corrompu.");
  }
}

function sanitizeFileName(fileName: string): string {
  const cleaned = fileName.replace(/[\\/]/g, "_").replace(/[\u0000-\u001f]/g, "").trim();
  return cleaned.slice(-200) || "fichier";
}

async function recordFile(data: {
  kind: FileKind;
  originalName: string;
  storageKey: string;
  url: string | null;
  sizeBytes: number;
}): Promise<UploadedFileInfo> {
  const file = await db.file.create({
    data: { ...data, mimeType: mimeTypeFor(data.kind, data.originalName) },
  });
  return { id: file.id, originalName: file.originalName, sizeBytes: file.sizeBytes };
}

export async function storeLocalUpload(kind: FileKind, upload: File): Promise<UploadedFileInfo> {
  const originalName = sanitizeFileName(upload.name);
  assertValidMeta(kind, originalName, upload.size);
  const content = new Uint8Array(await upload.arrayBuffer());
  assertValidSignature(kind, originalName, content.subarray(0, SIGNATURE_BYTES), content.byteLength);
  const storageKey = await saveLocalFile(originalName, content);
  return recordFile({ kind, originalName, storageKey, url: null, sizeBytes: content.byteLength });
}

export async function registerBlobUpload(input: {
  kind: FileKind;
  url: string;
  pathname: string;
  originalName: string;
}): Promise<UploadedFileInfo> {
  const blobUrl = new URL(input.url);
  if (blobUrl.protocol !== "https:" || !blobUrl.hostname.endsWith(BLOB_HOST_SUFFIX)) {
    throw new HttpError(400, "URL de fichier non autorisée.");
  }

  const response = await fetch(blobUrl, { headers: { Range: `bytes=0-${SIGNATURE_BYTES - 1}` } });
  if (!response.ok) {
    throw new HttpError(400, "Fichier introuvable dans le stockage.");
  }
  const contentRange = response.headers.get("content-range");
  const sizeBytes = Number(contentRange?.split("/")[1] ?? response.headers.get("content-length"));
  const head = new Uint8Array(await response.arrayBuffer()).subarray(0, SIGNATURE_BYTES);

  const originalName = sanitizeFileName(input.originalName);
  assertValidMeta(input.kind, originalName, sizeBytes);
  assertValidSignature(input.kind, originalName, head, sizeBytes);

  return recordFile({ kind: input.kind, originalName, storageKey: input.pathname, url: blobUrl.toString(), sizeBytes });
}
