"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { validateFileMeta, type FileKind } from "@/lib/files";
import type { UploadedFileInfo } from "@/lib/upload-types";
import { errorMessage } from "@/lib/client/api";
import { UploadAbortedError, uploadFile } from "@/lib/client/upload";

export type UploadItem = {
  key: string;
  file: File;
  previewUrl: string | null;
  status: "uploading" | "done" | "error";
  progress: number;
  uploaded: UploadedFileInfo | null;
  error: string | null;
};

type UseUploadQueueOptions = {
  kind: FileKind;
  maxFiles: number;
  onRejected: (message: string) => void;
};

export function useUploadQueue({ kind, maxFiles, onRejected }: UseUploadQueueOptions) {
  const [items, setItems] = useState<UploadItem[]>([]);
  const controllers = useRef(new Map<string, AbortController>());
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const patch = useCallback((key: string, changes: Partial<UploadItem>) => {
    setItems((current) => current.map((item) => (item.key === key ? { ...item, ...changes } : item)));
  }, []);

  const start = useCallback(
    (key: string, file: File) => {
      const controller = new AbortController();
      controllers.current.set(key, controller);
      patch(key, { status: "uploading", progress: 0, error: null });

      uploadFile(file, kind, {
        signal: controller.signal,
        onProgress: (progress) => patch(key, { progress }),
      })
        .then((uploaded) => patch(key, { status: "done", progress: 100, uploaded }))
        .catch((error: unknown) => {
          if (error instanceof UploadAbortedError) return;
          patch(key, { status: "error", error: errorMessage(error) });
        })
        .finally(() => controllers.current.delete(key));
    },
    [kind, patch],
  );

  const add = useCallback(
    (files: File[]): UploadItem[] => {
      const available = maxFiles - itemsRef.current.length;
      if (files.length > available) {
        onRejected(
          available <= 0
            ? `Vous avez atteint la limite de ${maxFiles} fichier${maxFiles > 1 ? "s" : ""}.`
            : `Seuls ${available} fichier${available > 1 ? "s" : ""} supplémentaire${available > 1 ? "s" : ""} peuvent être ajoutés.`,
        );
      }

      const accepted: UploadItem[] = [];
      for (const file of files.slice(0, Math.max(available, 0))) {
        const validationError = validateFileMeta(kind, file.name, file.size);
        if (validationError) {
          onRejected(`${file.name} : ${validationError}`);
          continue;
        }
        accepted.push({
          key: crypto.randomUUID(),
          file,
          previewUrl: kind === "REFERENCE_IMAGE" ? URL.createObjectURL(file) : null,
          status: "uploading",
          progress: 0,
          uploaded: null,
          error: null,
        });
      }

      if (accepted.length > 0) {
        setItems((current) => [...current, ...accepted]);
        for (const item of accepted) start(item.key, item.file);
      }
      return accepted;
    },
    [kind, maxFiles, onRejected, start],
  );

  const remove = useCallback((key: string) => {
    controllers.current.get(key)?.abort();
    setItems((current) => {
      const target = current.find((item) => item.key === key);
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
      return current.filter((item) => item.key !== key);
    });
  }, []);

  const retry = useCallback(
    (key: string) => {
      const target = itemsRef.current.find((item) => item.key === key);
      if (target) start(key, target.file);
    },
    [start],
  );

  const clear = useCallback(() => {
    for (const item of itemsRef.current) {
      controllers.current.get(item.key)?.abort();
      if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    }
    itemsRef.current = [];
    setItems([]);
  }, []);

  useEffect(() => {
    const activeControllers = controllers.current;
    return () => {
      for (const controller of activeControllers.values()) controller.abort();
      for (const item of itemsRef.current) {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, []);

  return {
    items,
    add,
    remove,
    retry,
    clear,
    isUploading: items.some((item) => item.status === "uploading"),
    hasErrors: items.some((item) => item.status === "error"),
    uploadedIds: items.flatMap((item) => (item.uploaded ? [item.uploaded.id] : [])),
  };
}
