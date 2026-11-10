import { FINISHES, URGENCIES, getMaterial, type FinishId, type MaterialId, type UrgencyId } from "@/lib/catalog";

const SETUP_FEE_CENTS = 500;
const MINIMUM_UNIT_PRICE_CENTS = 300;

const MATERIAL_USAGE_RATIO: Record<"FDM" | "SLA" | "SLS", number> = {
  FDM: 0.45,
  SLA: 0.7,
  SLS: 1,
};

const QUANTITY_DISCOUNTS = [
  { minQuantity: 50, discount: 0.2 },
  { minQuantity: 10, discount: 0.1 },
  { minQuantity: 5, discount: 0.05 },
] as const;

export type PriceInput = {
  volumeCm3: number;
  material: MaterialId;
  finish: FinishId;
  urgency: UrgencyId;
  quantity: number;
};

export type PriceBreakdown = {
  unitPriceCents: number;
  subtotalCents: number;
  discountRate: number;
  discountCents: number;
  setupFeeCents: number;
  totalCents: number;
};

export function quantityDiscountRate(quantity: number): number {
  return QUANTITY_DISCOUNTS.find((tier) => quantity >= tier.minQuantity)?.discount ?? 0;
}

export function estimatePrice(input: PriceInput): PriceBreakdown {
  const material = getMaterial(input.material);
  const finish = FINISHES.find((item) => item.id === input.finish);
  const urgency = URGENCIES.find((item) => item.id === input.urgency);
  if (!material || !finish || !urgency) {
    throw new Error("Options d'impression inconnues");
  }

  const usedVolume = input.volumeCm3 * MATERIAL_USAGE_RATIO[material.technology];
  const rawUnit = usedVolume * material.pricePerCm3Cents * finish.multiplier + finish.flatFeeCents;
  const unitPriceCents = Math.round(Math.max(MINIMUM_UNIT_PRICE_CENTS, rawUnit) * urgency.multiplier);
  const subtotalCents = unitPriceCents * input.quantity;
  const discountRate = quantityDiscountRate(input.quantity);
  const discountCents = Math.round(subtotalCents * discountRate);

  return {
    unitPriceCents,
    subtotalCents,
    discountRate,
    discountCents,
    setupFeeCents: SETUP_FEE_CENTS,
    totalCents: subtotalCents - discountCents + SETUP_FEE_CENTS,
  };
}

export const PRICING_RULES = {
  setupFeeCents: SETUP_FEE_CENTS,
  minimumUnitPriceCents: MINIMUM_UNIT_PRICE_CENTS,
  usageRatio: MATERIAL_USAGE_RATIO,
  quantityDiscounts: QUANTITY_DISCOUNTS,
} as const;
