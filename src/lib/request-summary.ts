import {
  BUDGETS,
  COLORS,
  DETAIL_LEVELS,
  FINISHES,
  OBJECT_TYPES,
  REQUEST_TYPES,
  URGENCIES,
  getMaterial,
  labelOf,
  type RequestType,
} from "@/lib/catalog";
import { formatDimensions, formatNumber, formatPrice } from "@/lib/format";
import { ANY_COLOR, MATERIAL_ADVICE } from "@/lib/validation";

export type RequestSummarySource = {
  type: string;
  material: string;
  color: string;
  quantity: number;
  notes: string | null;
  finish: string | null;
  urgency: string | null;
  volumeCm3: number | null;
  sizeXMm: number | null;
  sizeYMm: number | null;
  sizeZMm: number | null;
  estimatedPriceCents: number | null;
  description: string | null;
  objectType: string | null;
  approxDimensions: string | null;
  budget: string | null;
  detailLevel: string | null;
};

export type SummaryRow = { label: string; value: string };

export function requestTypeLabel(type: string): string {
  return REQUEST_TYPES[type as RequestType] ?? type;
}

export function materialLabel(id: string): string {
  if (id === MATERIAL_ADVICE) return "Conseil de l'atelier";
  return getMaterial(id)?.name ?? id;
}

export function colorLabel(id: string): string {
  if (id === ANY_COLOR) return "Indifférente";
  return labelOf(COLORS, id);
}

export function summarizeRequest(request: RequestSummarySource): SummaryRow[] {
  const rows: SummaryRow[] = [{ label: "Type de demande", value: requestTypeLabel(request.type) }];

  if (request.type === "CUSTOM_DESIGN") {
    rows.push(
      { label: "Type d'objet", value: labelOf(OBJECT_TYPES, request.objectType) },
      { label: "Dimensions souhaitées", value: request.approxDimensions ?? "—" },
      { label: "Niveau de détail", value: labelOf(DETAIL_LEVELS, request.detailLevel) },
      { label: "Budget", value: labelOf(BUDGETS, request.budget) },
    );
  }

  rows.push(
    { label: "Matériau", value: materialLabel(request.material) },
    { label: "Couleur", value: colorLabel(request.color) },
  );

  if (request.type === "FILE_PRINT") {
    rows.push(
      { label: "Finition", value: labelOf(FINISHES, request.finish) },
      { label: "Délai", value: labelOf(URGENCIES, request.urgency) },
    );
    if (request.sizeXMm && request.sizeYMm && request.sizeZMm) {
      rows.push({
        label: "Dimensions du modèle",
        value: formatDimensions(request.sizeXMm, request.sizeYMm, request.sizeZMm),
      });
    }
    if (request.volumeCm3) {
      rows.push({ label: "Volume", value: `${formatNumber(request.volumeCm3)} cm³` });
    }
  }

  rows.push({ label: "Quantité", value: String(request.quantity) });

  if (request.estimatedPriceCents !== null) {
    rows.push({ label: "Estimation", value: `${formatPrice(request.estimatedPriceCents)} TTC` });
  }

  return rows;
}
