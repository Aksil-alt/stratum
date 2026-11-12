import { mimeTypeFor, type FileKind } from "@/lib/files";
import type { UploadedFileInfo } from "@/lib/upload-types";
import { ApiRequestError, NETWORK_ERROR, postJson, toApiError } from "@/lib/client/api";

const MULTIPART_THRESHOLD_BYTES = 8 * 1024 * 1024;

type UploadOptions = {
  onProgress: (percentage: number) => void;
  signal: AbortSignal;
};

export class UploadAbortedError extends Error {
  constructor() {
    super("Envoi annulé.");
  }
}

function uploadLocally(file: File, kind: FileKind, { onProgress, signal }: UploadOptions): Promise<UploadedFileInfo> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append("kind", kind);
    formData.append("file", file);

    xhr.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    });
    xhr.addEventListener("load", () => {
      let body: unknown = null;
      try {
        body = JSON.parse(xhr.responseText);
      } catch {
        body = null;
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(body as UploadedFileInfo);
      } else {
        reject(toApiError(xhr.status, body));
      }
    });
    xhr.addEventListener("error", () => reject(new ApiRequestError(NETWORK_ERROR)));
    xhr.addEventListener("abort", () => reject(new UploadAbortedError()));
    signal.addEventListener("abort", () => xhr.abort(), { once: true });

    xhr.open("POST", "/api/uploads");
    xhr.send(formData);
  });
}

async function uploadRemotely(file: File, kind: FileKind, { onProgress, signal }: UploadOptions): Promise<UploadedFileInfo> {
  let blob;
  try {
    const { upload: uploadToBlob } = await import("@vercel/blob/client");
    blob = await uploadToBlob(file.name, file, {
      access: "public",
      handleUploadUrl: "/api/uploads/blob",
      clientPayload: kind,
      contentType: mimeTypeFor(kind, file.name),
      multipart: file.size > MULTIPART_THRESHOLD_BYTES,
      abortSignal: signal,
      onUploadProgress: ({ percentage }) => onProgress(Math.round(percentage)),
    });
  } catch (error) {
    if (signal.aborted) throw new UploadAbortedError();
    throw new ApiRequestError(error instanceof Error ? error.message : NETWORK_ERROR);
  }

  return postJson<UploadedFileInfo>("/api/uploads/register", {
    kind,
    url: blob.url,
    pathname: blob.pathname,
    originalName: file.name,
  });
}

export function uploadFile(file: File, kind: FileKind, options: UploadOptions): Promise<UploadedFileInfo> {
  return process.env.NEXT_PUBLIC_STORAGE_DRIVER === "blob"
    ? uploadRemotely(file, kind, options)
    : uploadLocally(file, kind, options);
}
