import { CalendarClock, Info } from "lucide-react";
import { getMaterial, type FinishId, type MaterialId, type UrgencyId } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { estimatePrice } from "@/lib/pricing";
import type { ModelMetrics } from "@/lib/validation";

type PriceEstimateProps = {
  metrics: ModelMetrics | null;
  material: MaterialId;
  finish: FinishId;
  urgency: UrgencyId;
  quantity: number;
};

const EXPRESS_LEAD_DAYS = 2;

function leadTimeLabel(material: MaterialId, urgency: UrgencyId): string {
  const days = urgency === "express" ? EXPRESS_LEAD_DAYS : (getMaterial(material)?.leadTimeDays ?? 5);
  return `Expédition sous ${days} jours ouvrés`;
}

export function PriceEstimate({ metrics, material, finish, urgency, quantity }: PriceEstimateProps) {
  const validQuantity = Number.isInteger(quantity) && quantity >= 1 && quantity <= 1000;

  if (!metrics) {
    return (
      <div className="rounded-2xl border bg-card p-5">
        <p className="text-sm font-medium">Estimation indisponible</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Le volume de ce modèle n&apos;a pas pu être calculé automatiquement (maillage ouvert ou non fermé). Envoyez votre
          demande : un technicien établit votre devis sous 24 h.
        </p>
      </div>
    );
  }

  const price = validQuantity ? estimatePrice({ volumeCm3: metrics.volumeCm3, material, finish, urgency, quantity }) : null;

  return (
    <div className="rounded-2xl border bg-card p-5" aria-live="polite">
      <p className="text-sm font-medium text-muted-foreground">Estimation</p>
      {price ? (
        <>
          <p className="mt-1 text-3xl font-semibold tracking-tight">
            {formatPrice(price.totalCents)} <span className="text-base font-normal text-muted-foreground">TTC</span>
          </p>
          <dl className="mt-4 space-y-1.5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">
                {quantity} × {formatPrice(price.unitPriceCents)}
              </dt>
              <dd>{formatPrice(price.subtotalCents)}</dd>
            </div>
            {price.discountCents > 0 && (
              <div className="flex justify-between gap-4 text-success">
                <dt>Remise quantité (−{Math.round(price.discountRate * 100)} %)</dt>
                <dd>−{formatPrice(price.discountCents)}</dd>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Préparation et contrôle</dt>
              <dd>{formatPrice(price.setupFeeCents)}</dd>
            </div>
          </dl>
        </>
      ) : (
        <p className="mt-1 text-sm text-muted-foreground">Indiquez une quantité valide pour afficher le prix.</p>
      )}
      <p className="mt-4 flex items-center gap-2 border-t pt-4 text-sm">
        <CalendarClock className="size-4 text-primary" aria-hidden="true" />
        {leadTimeLabel(material, urgency)}
      </p>
      <p className="mt-2 flex gap-2 text-xs text-muted-foreground">
        <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        Prix indicatif hors livraison, confirmé par un technicien après vérification du fichier.
      </p>
    </div>
  );
}
