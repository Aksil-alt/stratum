import "server-only";
import { randomUUID } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { absoluteUrl } from "@/lib/site";
import { getExtension } from "@/lib/files";
import { env } from "@/lib/server/env";

const uploadRoot = path.resolve(process.cwd(), env.UPLOAD_DIR);
const STORAGE_KEY_PATTERN = /^[0-9a-f-]{36}\.[a-z0-9]{2,5}$/;

export async function saveLocalFile(originalName: string, content: Uint8Array): Promise<string> {
  const storageKey = `${randomUUID()}.${getExtension(originalName)}`;
  await mkdir(uploadRoot, { recursive: true });
  await writeFile(path.join(uploadRoot, storageKey), content);
  return storageKey;
}

export async function openLocalFile(storageKey: string): Promise<{ stream: ReadableStream<Uint8Array>; size: number }> {
  if (!STORAGE_KEY_PATTERN.test(storageKey)) {
    throw new Error("Clé de stockage invalide");
  }
  const filePath = path.join(uploadRoot, storageKey);
  const { size } = await stat(filePath);
  const stream = Readable.toWeb(createReadStream(filePath)) as ReadableStream<Uint8Array>;
  return { stream, size };
}

export function fileDownloadUrl(file: { id: string; url: string | null }): string {
  return file.url ?? absoluteUrl(`/api/files/${file.id}`);
}
