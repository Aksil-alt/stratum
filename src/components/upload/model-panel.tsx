"use client";

import { AlertTriangle, CheckCircle2, FileBox, Loader2, RefreshCw, Replace } from "lucide-react";
import dynamic from "next/dynamic";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import type { UploadItem } from "@/hooks/use-upload-queue";
import { getExtension } from "@/lib/files";
import { formatBytes, formatDimensions, formatNumber } from "@/lib/format";
import type { LoadedModel } from "@/lib/client/model-loader";

const ModelViewer = dynamic(() => import("@/components/viewer/model-viewer").then((mod) => mod.ModelViewer), {
  ssr: false,
  loading: () => <Skeleton className="aspect-[4/3] w-full rounded-xl" />,
});

export type ModelState =
  | { status: "parsing" }
  | { status: "ready"; model: LoadedModel }
  | { status: "error"; message: string };

type ModelPanelProps = {
  item: UploadItem;
  modelState: ModelState;
  colorHex: string;
  onReplace: () => void;
  onRetryUpload: () => void;
};

function ViewerArea({ modelState, colorHex }: { modelState: ModelState; colorHex: string }) {
  if (modelState.status === "ready") {
    return <ModelViewer geometry={modelState.model.geometry} color={colorHex} className="aspect-[4/3] w-full" />;
  }
  if (modelState.status === "parsing") {
    return (
      <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 rounded-xl border bg-muted/40 text-sm text-muted-foreground">
        <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
        Analyse du modèle en cours…
      </div>
    );
  }
  return (
    <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 rounded-xl border border-dashed bg-muted/40 p-6 text-center">
      <AlertTriangle className="size-6 text-highlight" aria-hidden="true" />
      <p className="text-sm font-medium">Aperçu 3D indisponible</p>
      <p className="max-w-sm text-sm text-muted-foreground">
        {modelState.message} Vous pouvez tout de même envoyer votre demande, notre équipe ouvrira le fichier manuellement.
      </p>
    </div>
  );
}

export function ModelPanel({ item, modelState, colorHex, onReplace, onRetryUpload }: ModelPanelProps) {
  const model = modelState.status === "ready" ? modelState.model : null;

  return (
    <div className="space-y-4">
      <ViewerArea modelState={modelState} colorHex={colorHex} />

      <div className="rounded-2xl border bg-card p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <FileBox className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="truncate font-medium" title={item.file.name}>
                {item.file.name}
              </p>
              <p className="text-sm text-muted-foreground">
                {getExtension(item.file.name).toUpperCase()} · {formatBytes(item.file.size)}
              </p>
            </div>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={onReplace}>
            <Replace data-icon="inline-start" />
            Changer
          </Button>
        </div>

        {model?.metrics && (
          <dl className="mt-4 grid grid-cols-2 gap-3 border-t pt-4 text-sm sm:grid-cols-3">
            <div className="col-span-2 sm:col-span-1">
              <dt className="text-muted-foreground">Dimensions</dt>
              <dd className="font-medium">{formatDimensions(model.metrics.sizeXMm, model.metrics.sizeYMm, model.metrics.sizeZMm)}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Volume</dt>
              <dd className="font-medium">{formatNumber(model.metrics.volumeCm3)} cm³</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Triangles</dt>
              <dd className="font-medium">{model.triangleCount.toLocaleString("fr-FR")}</dd>
            </div>
          </dl>
        )}

        {model?.unitWarning && (
          <Alert className="mt-4">
            <AlertTriangle aria-hidden="true" />
            <AlertTitle>Vérifiez l&apos;unité de votre fichier</AlertTitle>
            <AlertDescription>
              Les dimensions semblent inhabituelles : le modèle a peut-être été exporté en mètres ou en pouces. Précisez
              l&apos;échelle souhaitée dans les notes.
            </AlertDescription>
          </Alert>
        )}

        <div className="mt-4 border-t pt-4" aria-live="polite">
          {item.status === "uploading" && (
            <div className="space-y-2">
              <p className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
                  Envoi sécurisé du fichier…
                </span>
                <span className="font-mono text-muted-foreground">{item.progress} %</span>
              </p>
              <Progress value={item.progress} aria-label="Progression de l'envoi" />
            </div>
          )}
          {item.status === "done" && (
            <p className="flex items-center gap-2 text-sm text-success">
              <CheckCircle2 className="size-4" aria-hidden="true" />
              Fichier reçu par nos serveurs
            </p>
          )}
          {item.status === "error" && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-sm text-destructive">
                <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
                {item.error}
              </p>
              <Button type="button" variant="outline" size="sm" onClick={onRetryUpload}>
                <RefreshCw data-icon="inline-start" />
                Réessayer
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
