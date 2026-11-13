import { Clock, Thermometer } from "lucide-react";
import type { Metadata } from "next";
import { CtaBanner } from "@/components/shared/cta-banner";
import { PageHeader } from "@/components/shared/page-header";
import { RatingDots } from "@/components/shared/rating-dots";
import { Badge } from "@/components/ui/badge";
import { COLORS, FINISHES, MATERIALS, MATERIAL_PROPERTY_LABELS, labelOf } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";

export const metadata: Metadata = {
  title: "Matériaux",
  description:
    "Comparez les matériaux d'impression 3D : PLA, PETG, ABS, TPU, résine et nylon PA12. Résistance, flexibilité, tenue thermique, couleurs et finitions.",
};

const TECHNOLOGIES = [
  {
    id: "FDM",
    name: "FDM · dépôt de filament",
    description: "Un filament fondu est déposé couche par couche. Économique, robuste, idéal pour les grandes pièces et les prototypes fonctionnels.",
  },
  {
    id: "SLA",
    name: "SLA · stéréolithographie",
    description: "Une résine liquide est durcie par un laser UV. Surfaces lisses et détails extrêmement fins pour les petites pièces.",
  },
  {
    id: "SLS",
    name: "SLS · frittage laser",
    description: "Une poudre de nylon est fusionnée par laser, sans supports. Pièces mécaniques solides et géométries impossibles autrement.",
  },
] as const;

export default function MaterialsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Matériaux"
        title="Choisir le bon matériau"
        description="Chaque matériau a ses forces. Comparez leurs propriétés pour trouver celui qui convient à votre pièce — ou laissez-nous vous conseiller."
      />

      <section className="container-page py-14 sm:py-20">
        <ul className="grid gap-4 md:grid-cols-3">
          {TECHNOLOGIES.map((technology) => (
            <li key={technology.id} className="rounded-2xl border bg-muted/30 p-5">
              <h2 className="font-semibold">{technology.name}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{technology.description}</p>
            </li>
          ))}
        </ul>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {MATERIALS.map((material) => (
            <article key={material.id} id={material.id} className="scroll-mt-24 rounded-2xl border bg-card p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-semibold">{material.name}</h2>
                  <p className="text-muted-foreground">{material.tagline}</p>
                </div>
                <div className="text-right">
                  <Badge variant="outline" className="font-mono">
                    {material.technology}
                  </Badge>
                  <p className="mt-2 text-sm">
                    <span className="font-semibold">{formatPrice(material.pricePerCm3Cents)}</span>
                    <span className="text-muted-foreground"> / cm³</span>
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{material.description}</p>

              <div className="mt-6 grid gap-6 sm:grid-cols-2">
                <div className="space-y-2.5">
                  {(Object.keys(MATERIAL_PROPERTY_LABELS) as Array<keyof typeof MATERIAL_PROPERTY_LABELS>).map((property) => (
                    <RatingDots key={property} label={MATERIAL_PROPERTY_LABELS[property]} value={material.properties[property]} />
                  ))}
                </div>
                <dl className="space-y-2.5 text-sm">
                  <div className="flex items-center gap-2">
                    <Thermometer className="size-4 text-primary" aria-hidden="true" />
                    <dt className="text-muted-foreground">Température max :</dt>
                    <dd className="font-medium">{material.maxTemperatureC} °C</dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="size-4 text-primary" aria-hidden="true" />
                    <dt className="text-muted-foreground">Délai standard :</dt>
                    <dd className="font-medium">{material.leadTimeDays} jours</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Finitions :</dt>
                    <dd className="font-medium">{material.finishes.map((finish) => labelOf(FINISHES, finish)).join(", ")}</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2 border-t pt-5">
                {material.colors.map((colorId) => {
                  const color = COLORS.find((entry) => entry.id === colorId);
                  return (
                    <span key={colorId} className="flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs">
                      <span className="size-3 rounded-full ring-1 ring-black/10 dark:ring-white/20" style={{ backgroundColor: color?.hex }} aria-hidden="true" />
                      {color?.label}
                    </span>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {material.useCases.map((useCase) => (
                  <Badge key={useCase} variant="secondary">
                    {useCase}
                  </Badge>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
