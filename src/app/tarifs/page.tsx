import { Check } from "lucide-react";
import type { Metadata } from "next";
import { CtaBanner } from "@/components/shared/cta-banner";
import { PageHeader } from "@/components/shared/page-header";
import { SectionHeading } from "@/components/shared/section-heading";
import { Badge } from "@/components/ui/badge";
import { FINISHES, MATERIALS, URGENCIES } from "@/lib/catalog";
import { formatNumber, formatPrice } from "@/lib/format";
import { PRICING_RULES, estimatePrice } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Tarifs",
  description:
    "Grille tarifaire transparente de l'impression 3D : prix au cm³ par matériau, finitions, délais express, remises sur quantité et modélisation sur mesure.",
};

const EXAMPLES = [
  { label: "Porte-clés", volumeCm3: 6 },
  { label: "Figurine 10 cm", volumeCm3: 45 },
  { label: "Boîtier électronique", volumeCm3: 140 },
] as const;

const DESIGN_TIERS = [
  {
    name: "Simple",
    price: "dès 40 €",
    description: "Pièces géométriques, supports, entretoises, adaptation d'un modèle existant.",
    features: ["1 aller-retour de modifications", "Fichier STL fourni", "Délai 2 à 3 jours"],
  },
  {
    name: "Intermédiaire",
    price: "90 – 200 €",
    description: "Pièces mécaniques à cotes précises, boîtiers, objets décoratifs détaillés.",
    features: ["3 allers-retours de modifications", "Fichiers STL et STEP fournis", "Délai 3 à 5 jours"],
    highlighted: true,
  },
  {
    name: "Complexe",
    price: "Sur devis",
    description: "Figurines organiques, sculptures, assemblages multi-pièces, rétro-conception.",
    features: ["Modifications illimitées jusqu'à validation", "Rendus 3D intermédiaires", "Planning dédié"],
  },
] as const;

const SHIPPING = [
  { label: "Retrait à l'atelier (Lyon 7e)", value: "Gratuit" },
  { label: "Colissimo France métropolitaine", value: "5,90 €" },
  { label: "Livraison offerte", value: "dès 80 € de commande" },
  { label: "Europe (UE)", value: "dès 12,90 €" },
] as const;

export default function PricingPage() {
  return (
    <>
      <PageHeader
        eyebrow="Tarifs"
        title="Des prix clairs, calculés au volume"
        description="Le prix dépend du volume réel de matière, du matériau, de la finition et du délai. Pas d'abonnement, pas de frais cachés : l'estimation en ligne suit exactement cette grille."
      />

      <section className="container-page py-14 sm:py-20">
        <SectionHeading eyebrow="Impression" title="Prix par matériau" align="left" />
        <div className="mt-8 overflow-x-auto rounded-2xl border">
          <table className="w-full min-w-[640px] text-sm">
            <caption className="sr-only">Prix d&apos;impression par matériau et exemples</caption>
            <thead className="bg-muted/50 text-left">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Matériau</th>
                <th scope="col" className="px-4 py-3 font-medium">Prix / cm³</th>
                {EXAMPLES.map((example) => (
                  <th key={example.label} scope="col" className="px-4 py-3 font-medium">
                    {example.label}
                    <span className="block text-xs font-normal text-muted-foreground">{formatNumber(example.volumeCm3)} cm³</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {MATERIALS.map((material) => (
                <tr key={material.id}>
                  <th scope="row" className="px-4 py-3 text-left font-medium">
                    {material.name}{" "}
                    <Badge variant="outline" className="ml-1 font-mono text-[10px]">
                      {material.technology}
                    </Badge>
                  </th>
                  <td className="px-4 py-3">{formatPrice(material.pricePerCm3Cents)}</td>
                  {EXAMPLES.map((example) => (
                    <td key={example.label} className="px-4 py-3 text-muted-foreground">
                      {formatPrice(
                        estimatePrice({
                          volumeCm3: example.volumeCm3,
                          material: material.id,
                          finish: "raw",
                          urgency: "standard",
                          quantity: 1,
                        }).totalCents,
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Exemples pour une pièce, finition brute, délai standard, frais de préparation inclus. Le prix au cm³ s&apos;applique
          au volume de matière réellement utilisé ({Math.round(PRICING_RULES.usageRatio.FDM * 100)} % du volume du modèle en
          FDM grâce au remplissage optimisé, {Math.round(PRICING_RULES.usageRatio.SLA * 100)} % en résine évidée, 100 % en SLS).
        </p>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border bg-card p-6">
            <h2 className="font-semibold">Finitions</h2>
            <dl className="mt-4 space-y-3 text-sm">
              {FINISHES.map((finish) => (
                <div key={finish.id} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{finish.label}</dt>
                  <dd className="text-right font-medium">
                    {finish.multiplier === 1 ? "Inclus" : `+${Math.round((finish.multiplier - 1) * 100)} %`}
                    {finish.flatFeeCents > 0 && ` + ${formatPrice(finish.flatFeeCents)}`}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="rounded-2xl border bg-card p-6">
            <h2 className="font-semibold">Délais et quantités</h2>
            <dl className="mt-4 space-y-3 text-sm">
              {URGENCIES.map((urgency) => (
                <div key={urgency.id} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{urgency.label}</dt>
                  <dd className="font-medium">{urgency.multiplier === 1 ? "Inclus" : `+${Math.round((urgency.multiplier - 1) * 100)} %`}</dd>
                </div>
              ))}
              {[...PRICING_RULES.quantityDiscounts].reverse().map((tier) => (
                <div key={tier.minQuantity} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Dès {tier.minQuantity} pièces</dt>
                  <dd className="font-medium text-success">−{Math.round(tier.discount * 100)} %</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="rounded-2xl border bg-card p-6">
            <h2 className="font-semibold">Frais et livraison</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Préparation et contrôle</dt>
                <dd className="font-medium">{formatPrice(PRICING_RULES.setupFeeCents)} / commande</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Minimum par pièce</dt>
                <dd className="font-medium">{formatPrice(PRICING_RULES.minimumUnitPriceCents)}</dd>
              </div>
              {SHIPPING.map((item) => (
                <div key={item.label} className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">{item.label}</dt>
                  <dd className="text-right font-medium">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="border-t bg-muted/40 py-14 sm:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="Modélisation"
            title="Création de fichier sur mesure"
            description="Le coût de conception s'ajoute à celui de l'impression. Il est fixé dans votre devis avant tout travail."
          />
          <ul className="mt-12 grid gap-6 lg:grid-cols-3">
            {DESIGN_TIERS.map((tier) => (
              <li
                key={tier.name}
                className={
                  "highlighted" in tier
                    ? "relative rounded-2xl border-2 border-primary bg-card p-6 shadow-lg shadow-primary/10"
                    : "rounded-2xl border bg-card p-6"
                }
              >
                {"highlighted" in tier && <Badge className="absolute -top-3 left-6">Le plus demandé</Badge>}
                <h3 className="font-semibold">{tier.name}</h3>
                <p className="mt-2 text-3xl font-semibold tracking-tight">{tier.price}</p>
                <p className="mt-3 text-sm text-muted-foreground">{tier.description}</p>
                <ul className="mt-5 space-y-2 text-sm">
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
