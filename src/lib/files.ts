export const MODEL_EXTENSIONS = ["stl", "obj", "3mf", "step", "stp", "ply"] as const;
export type ModelExtension = (typeof MODEL_EXTENSIONS)[number];

export const IMAGE_MIME_TYPES = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
} as const;
export type ImageExtension = keyof typeof IMAGE_MIME_TYPES;
export const IMAGE_EXTENSIONS = Object.keys(IMAGE_MIME_TYPES) as ImageExtension[];

export const MAX_MODEL_SIZE_BYTES = 50 * 1024 * 1024;
export const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;
export const MAX_REFERENCE_IMAGES = 8;

export const FILE_KINDS = ["MODEL", "REFERENCE_IMAGE"] as const;
export type FileKind = (typeof FILE_KINDS)[number];

export const MODEL_MIME_TYPE = "application/octet-stream";

export function getExtension(fileName: string): string {
  const dotIndex = fileName.lastIndexOf(".");
  return dotIndex === -1 ? "" : fileName.slice(dotIndex + 1).toLowerCase();
}

export function isModelExtension(extension: string): extension is ModelExtension {
  return (MODEL_EXTENSIONS as ReadonlyArray<string>).includes(extension);
}

export function isImageExtension(extension: string): extension is ImageExtension {
  return extension in IMAGE_MIME_TYPES;
}

export function mimeTypeFor(kind: FileKind, fileName: string): string {
  const extension = getExtension(fileName);
  if (kind === "REFERENCE_IMAGE" && isImageExtension(extension)) {
    return IMAGE_MIME_TYPES[extension];
  }
  return MODEL_MIME_TYPE;
}

export function maxSizeFor(kind: FileKind): number {
  return kind === "MODEL" ? MAX_MODEL_SIZE_BYTES : MAX_IMAGE_SIZE_BYTES;
}

export function acceptAttributeFor(kind: FileKind): string {
  const extensions = kind === "MODEL" ? MODEL_EXTENSIONS : IMAGE_EXTENSIONS;
  return extensions.map((extension) => `.${extension}`).join(",");
}

export function validateFileMeta(kind: FileKind, fileName: string, sizeBytes: number): string | null {
  const extension = getExtension(fileName);
  const allowed = kind === "MODEL" ? isModelExtension(extension) : isImageExtension(extension);
  if (!allowed) {
    return kind === "MODEL"
      ? "Format non pris en charge. Formats acceptés : STL, OBJ, 3MF, STEP, STP, PLY."
      : "Format d'image non pris en charge. Formats acceptés : JPG, PNG, WEBP.";
  }
  if (sizeBytes === 0) {
    return "Le fichier est vide.";
  }
  if (sizeBytes > maxSizeFor(kind)) {
    return kind === "MODEL"
      ? "Le fichier dépasse la taille maximale de 50 Mo."
      : "L'image dépasse la taille maximale de 10 Mo.";
  }
  return null;
}
