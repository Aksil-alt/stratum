"use client";

import { AlertTriangle, Loader2, RefreshCw, X } from "lucide-react";
import { FileDropzone } from "@/components/forms/file-dropzone";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { UploadItem } from "@/hooks/use-upload-queue";
import { MAX_REFERENCE_IMAGES } from "@/lib/files";

type ReferenceImagesProps = {
  items: UploadItem[];
  onAdd: (files: File[]) => void;
  onRemove: (key: string) => void;
  onRetry: (key: string) => void;
};

export function ReferenceImages({ items, onAdd, onRemove, onRetry }: ReferenceImagesProps) {
  const remaining = MAX_REFERENCE_IMAGES - items.length;

  return (
    <div className="space-y-4">
      <FileDropzone
        kind="REFERENCE_IMAGE"
        multiple
        size="compact"
        disabled={remaining <= 0}
        title={remaining > 0 ? "Ajoutez des images de référence" : "Nombre maximal d'images atteint"}
        hint={`Photos, croquis, captures… JPG, PNG ou WEBP · 10 Mo max · ${remaining} restante${remaining > 1 ? "s" : ""}`}
        buttonLabel="Choisir des images"
        onFiles={onAdd}
      />

      {items.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Images ajoutées">
          {items.map((item) => (
            <li key={item.key} className="group relative aspect-square overflow-hidden rounded-xl border bg-muted">
              {item.previewUrl && (
                // eslint-disable-next-line @next/next/no-img-element -- aperçu local d'un fichier (blob:) non optimisable
                <img src={item.previewUrl} alt={item.file.name} className="size-full object-cover" />
              )}

              {item.status === "uploading" && (
                <div className="absolute inset-x-0 bottom-0 space-y-1 bg-background/85 p-2 backdrop-blur">
                  <p className="flex items-center gap-1.5 text-xs">
                    <Loader2 className="size-3 animate-spin" aria-hidden="true" />
                    {item.progress} %
                  </p>
                  <Progress value={item.progress} className="h-1" aria-label={`Envoi de ${item.file.name}`} />
                </div>
              )}

              {item.status === "error" && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-background/90 p-2 text-center">
                  <AlertTriangle className="size-5 text-destructive" aria-hidden="true" />
                  <p className="line-clamp-3 text-xs text-destructive">{item.error}</p>
                  <Button type="button" size="xs" variant="outline" onClick={() => onRetry(item.key)}>
                    <RefreshCw data-icon="inline-start" />
                    Réessayer
                  </Button>
                </div>
              )}

              <Button
                type="button"
                size="icon-xs"
                variant="secondary"
                onClick={() => onRemove(item.key)}
                className="absolute top-1.5 right-1.5 bg-background/90 shadow-sm"
                aria-label={`Retirer ${item.file.name}`}
              >
                <X />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
