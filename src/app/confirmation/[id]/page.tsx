import { CheckCircle2, Download, FileBox, ImageIcon, Mail } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { formatBytes, formatDate } from "@/lib/format";
import { requestTypeLabel, summarizeRequest } from "@/lib/request-summary";
import { siteConfig } from "@/lib/site";
import { emailEnabled } from "@/lib/server/env";
import { findRequestForConfirmation } from "@/lib/server/requests";

export const metadata: Metadata = {
  title: "Demande envoyée",
  robots: { index: false, follow: false },
};

type ConfirmationPageProps = { params: Promise<{ id: string }> };

const nextSteps = {
  FILE_PRINT: [
    "Un technicien vérifie l'imprimabilité de votre fichier (épaisseurs, orientation, supports).",
    "Vous recevez votre devis définitif par email sous 24 h ouvrées.",
    "Après validation et paiement, la fabrication démarre immédiatement.",
  ],
  CUSTOM_DESIGN: [
    "Un modeleur étudie votre description et vos images de référence.",
    "Vous recevez une proposition et un devis de conception sous 48 h ouvrées.",
    "Vous validez le modèle 3D avant que nous lancions l'impression.",
  ],
} as const;

export default async function ConfirmationPage({ params }: ConfirmationPageProps) {
  const { id } = await params;
  const request = await findRequestForConfirmation(id);
  if (!request) notFound();

  const steps = request.type === "CUSTOM_DESIGN" ? nextSteps.CUSTOM_DESIGN : nextSteps.FILE_PRINT;
  const freeText = request.type === "CUSTOM_DESIGN" ? request.description : request.notes;

  return (
    <div className="container-page max-w-3xl py-12 sm:py-16">
      <div className="text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-success/15 text-success">
          <CheckCircle2 className="size-7" aria-hidden="true" />
        </span>
        <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">Merci {request.user.name} !</h1>
        <p className="mt-3 text-lg text-muted-foreground">Votre demande a bien été enregistrée.</p>
        <p className="mt-6 inline-flex flex-col items-center rounded-xl border bg-muted/40 px-5 py-3">
          <span className="text-xs tracking-wide text-muted-foreground uppercase">Référence</span>
          <span className="font-mono text-xl font-semibold">{request.reference}</span>
        </p>
        <p className="mt-4 flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Mail className="size-4" aria-hidden="true" />
          {emailEnabled
            ? `Un récapitulatif est envoyé à ${request.user.email}`
            : "Version de démonstration : aucun email n'est envoyé. Gardez cette page pour retrouver votre récapitulatif."}
        </p>
      </div>

      <section className="mt-12 rounded-2xl border bg-card p-6">
        <h2 className="text-lg font-semibold">Et maintenant ?</h2>
        <ol className="mt-4 space-y-3">
          {steps.map((step, index) => (
            <li key={step} className="flex gap-3 text-sm">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                {index + 1}
              </span>
              <span className="pt-0.5 text-muted-foreground">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-6 rounded-2xl border bg-card p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-semibold">Récapitulatif</h2>
          <p className="text-sm text-muted-foreground">
            {requestTypeLabel(request.type)} · {formatDate(request.createdAt)}
          </p>
        </div>
        <dl className="mt-4 divide-y">
          {summarizeRequest(request).map((row) => (
            <div key={row.label} className="flex justify-between gap-4 py-2.5 text-sm">
              <dt className="text-muted-foreground">{row.label}</dt>
              <dd className="text-right font-medium">{row.value}</dd>
            </div>
          ))}
        </dl>
        {freeText && (
          <div className="mt-4 rounded-xl bg-muted/50 p-4">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {request.type === "CUSTOM_DESIGN" ? "Description" : "Notes"}
            </p>
            <p className="mt-1 text-sm whitespace-pre-line">{freeText}</p>
          </div>
        )}
        {request.files.length > 0 && (
          <div className="mt-6">
            <h3 className="text-sm font-medium">Fichiers joints</h3>
            <ul className="mt-3 space-y-2">
              {request.files.map((file) => (
                <li key={file.id} className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-sm">
                  <span className="flex min-w-0 items-center gap-2">
                    {file.kind === "MODEL" ? (
                      <FileBox className="size-4 shrink-0 text-primary" aria-hidden="true" />
                    ) : (
                      <ImageIcon className="size-4 shrink-0 text-primary" aria-hidden="true" />
                    )}
                    <span className="truncate">{file.originalName}</span>
                    <span className="shrink-0 text-muted-foreground">{formatBytes(file.sizeBytes)}</span>
                  </span>
                  <a
                    href={file.url ?? `/api/files/${file.id}`}
                    className="shrink-0 text-muted-foreground hover:text-foreground"
                    aria-label={`Télécharger ${file.originalName}`}
                  >
                    <Download className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
        <Button asChild className="h-11 px-6">
          <Link href="/">Retour à l&apos;accueil</Link>
        </Button>
        <Button asChild variant="outline" className="h-11 px-6">
          <a href={`mailto:${siteConfig.contact.email}?subject=${encodeURIComponent(`Demande ${request.reference}`)}`}>
            Une question sur ma demande
          </a>
        </Button>
      </div>
    </div>
  );
}
