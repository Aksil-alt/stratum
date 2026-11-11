import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { FadeIn } from "@/components/shared/fade-in";
import { SectionHeading } from "@/components/shared/section-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { COLORS, MATERIALS } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";

export function MaterialsSection() {
  return (
    <section className="py-20 sm:py-24">
      <div className="container-page">
        <SectionHeading
          eyebrow="Matériaux"
          title="Le bon matériau pour chaque usage"
          description="Des plastiques techniques aux résines haute définition, nous sélectionnons des filaments et poudres de qualité industrielle."
        />
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {MATERIALS.map((material, index) => (
            <li key={material.id}>
              <FadeIn delay={index * 0.05} className="flex h-full flex-col rounded-2xl border bg-card p-6 transition-colors hover:border-primary/40">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-semibold">{material.name}</h3>
                    <p className="text-sm text-muted-foreground">{material.tagline}</p>
                  </div>
                  <Badge variant="outline" className="font-mono">
                    {material.technology}
                  </Badge>
                </div>
                <p className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">{material.description}</p>
                <div className="mt-5 flex items-center justify-between gap-3 border-t pt-4">
                  <span className="flex -space-x-1" aria-label={`${material.colors.length} couleurs disponibles`}>
                    {material.colors.slice(0, 6).map((colorId) => (
                      <span
                        key={colorId}
                        className="size-5 rounded-full border-2 border-card ring-1 ring-border"
                        style={{ backgroundColor: COLORS.find((color) => color.id === colorId)?.hex }}
                        aria-hidden="true"
                      />
                    ))}
                  </span>
                  <span className="text-sm">
                    dès <span className="font-semibold">{formatPrice(material.pricePerCm3Cents)}</span>
                    <span className="text-muted-foreground"> / cm³</span>
                  </span>
                </div>
              </FadeIn>
            </li>
          ))}
        </ul>
        <div className="mt-10 text-center">
          <Button asChild variant="outline" className="h-10 px-5">
            <Link href="/materiaux">
              Comparer les matériaux <ArrowRight data-icon="inline-end" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
