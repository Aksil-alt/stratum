"use client";

import { AlertTriangle } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container-page flex flex-col items-center py-24 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertTriangle className="size-7" aria-hidden="true" />
      </span>
      <h1 className="mt-6 text-3xl font-semibold tracking-tight">Une erreur est survenue</h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        Le problème vient de notre côté. Réessayez dans un instant ; s&apos;il persiste, contactez-nous.
      </p>
      {error.digest && <p className="mt-2 font-mono text-xs text-muted-foreground">Code : {error.digest}</p>}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button onClick={reset} className="h-11 px-6">
          Réessayer
        </Button>
        <Button asChild variant="outline" className="h-11 px-6">
          <Link href="/">Retour à l&apos;accueil</Link>
        </Button>
      </div>
    </div>
  );
}
