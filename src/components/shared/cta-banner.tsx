import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function CtaBanner() {
  return (
    <section className="py-20 sm:py-24">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-14 text-center text-primary-foreground sm:px-12">
          <div className="absolute inset-0 bg-grid opacity-30" aria-hidden="true" />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Prêt à donner vie à votre projet ?</h2>
            <p className="mt-4 text-lg text-primary-foreground/80">
              Obtenez une estimation en moins d&apos;une minute, ou confiez-nous la conception de A à Z.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild variant="secondary" className="h-12 px-6 text-base">
                <Link href="/upload">
                  J&apos;ai mon fichier 3D <ArrowRight data-icon="inline-end" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="h-12 border-primary-foreground/40 bg-transparent px-6 text-base text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground dark:border-primary-foreground/40 dark:bg-transparent"
              >
                <Link href="/demande">Je veux que vous le créiez</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
