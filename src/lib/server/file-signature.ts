import "server-only";
import { getExtension, type FileKind } from "@/lib/files";

export const SIGNATURE_BYTES = 512;

const decoder = new TextDecoder("latin1");

function startsWithBytes(bytes: Uint8Array, signature: number[], offset = 0): boolean {
  return signature.every((value, index) => bytes[offset + index] === value);
}

function leadingText(bytes: Uint8Array): string {
  return decoder.decode(bytes.subarray(0, 64)).replace(/^﻿/, "").trimStart();
}

function isText(bytes: Uint8Array): boolean {
  return !bytes.includes(0);
}

function isStl(bytes: Uint8Array, totalSize: number): boolean {
  if (bytes.length >= 84) {
    const triangleCount = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength).getUint32(80, true);
    if (84 + triangleCount * 50 === totalSize) return true;
  }
  return isText(bytes) && leadingText(bytes).toLowerCase().startsWith("solid");
}

export function hasValidSignature(kind: FileKind, fileName: string, head: Uint8Array, totalSize: number): boolean {
  const extension = getExtension(fileName);

  if (kind === "REFERENCE_IMAGE") {
    switch (extension) {
      case "jpg":
      case "jpeg":
        return startsWithBytes(head, [0xff, 0xd8, 0xff]);
      case "png":
        return startsWithBytes(head, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
      case "webp":
        return startsWithBytes(head, [0x52, 0x49, 0x46, 0x46]) && startsWithBytes(head, [0x57, 0x45, 0x42, 0x50], 8);
      default:
        return false;
    }
  }

  switch (extension) {
    case "stl":
      return isStl(head, totalSize);
    case "obj":
      return isText(head);
    case "3mf":
      return startsWithBytes(head, [0x50, 0x4b, 0x03, 0x04]);
    case "step":
    case "stp":
      return leadingText(head).startsWith("ISO-10303-21");
    case "ply":
      return leadingText(head).startsWith("ply");
    default:
      return false;
  }
}
