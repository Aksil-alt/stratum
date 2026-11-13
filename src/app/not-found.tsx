import { SearchX } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-page flex flex-col items-center py-24 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
        <SearchX className="size-7" aria-hidden="true" />
      </span>
      <p className="mt-6 font-mono text-sm text-muted-foreground">Erreur 404</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">Page introuvable</h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        La page ou la demande que vous cherchez n&apos;existe pas, ou le lien est incomplet.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button asChild className="h-11 px-6">
          <Link href="/">Retour à l&apos;accueil</Link>
        </Button>
        <Button asChild variant="outline" className="h-11 px-6">
          <Link href="/contact">Nous contacter</Link>
        </Button>
      </div>
    </div>
  );
}
