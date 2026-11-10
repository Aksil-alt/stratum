export const COLORS = [
  { id: "black", label: "Noir", hex: "#1c1c1e" },
  { id: "white", label: "Blanc", hex: "#f4f4f2" },
  { id: "grey", label: "Gris", hex: "#8e8e93" },
  { id: "red", label: "Rouge", hex: "#d63a2f" },
  { id: "blue", label: "Bleu", hex: "#2f6fd6" },
  { id: "green", label: "Vert", hex: "#2f9e5a" },
  { id: "orange", label: "Orange", hex: "#f08a24" },
  { id: "yellow", label: "Jaune", hex: "#f2c230" },
  { id: "translucent", label: "Translucide", hex: "#cfe3ea" },
  { id: "natural", label: "Naturel", hex: "#e8e1d0" },
] as const;

export type ColorId = (typeof COLORS)[number]["id"];

export const FINISHES = [
  {
    id: "raw",
    label: "Brut",
    description: "Sortie d'imprimante, supports retirés. Lignes de couche visibles.",
    multiplier: 1,
    flatFeeCents: 0,
  },
  {
    id: "sanded",
    label: "Poncé",
    description: "Ponçage manuel pour atténuer les couches et adoucir le toucher.",
    multiplier: 1.25,
    flatFeeCents: 0,
  },
  {
    id: "primed",
    label: "Apprêté",
    description: "Poncé puis sous-couche grise, prêt à être peint par vos soins.",
    multiplier: 1.4,
    flatFeeCents: 300,
  },
  {
    id: "painted",
    label: "Peint",
    description: "Poncé, apprêté et peint dans la teinte choisie, avec vernis de protection.",
    multiplier: 1.6,
    flatFeeCents: 800,
  },
] as const;

export type FinishId = (typeof FINISHES)[number]["id"];

type Rating = 1 | 2 | 3 | 4 | 5;

type MaterialDefinition = {
  id: string;
  name: string;
  technology: "FDM" | "SLA" | "SLS";
  tagline: string;
  description: string;
  pricePerCm3Cents: number;
  properties: { strength: Rating; flexibility: Rating; heatResistance: Rating; detail: Rating };
  maxTemperatureC: number;
  leadTimeDays: number;
  colors: ReadonlyArray<ColorId>;
  finishes: ReadonlyArray<FinishId>;
  useCases: ReadonlyArray<string>;
};

export const MATERIALS = [
  {
    id: "pla",
    name: "PLA",
    technology: "FDM",
    tagline: "Le polyvalent économique",
    description:
      "Biosourcé, rigide et précis. Idéal pour les prototypes visuels, maquettes, objets décoratifs et pièces peu sollicitées.",
    pricePerCm3Cents: 12,
    properties: { strength: 3, flexibility: 1, heatResistance: 1, detail: 4 },
    maxTemperatureC: 55,
    leadTimeDays: 3,
    colors: ["black", "white", "grey", "red", "blue", "green", "orange", "yellow"],
    finishes: ["raw", "sanded", "primed", "painted"],
    useCases: ["Prototypes", "Maquettes", "Décoration", "Figurines"],
  },
  {
    id: "petg",
    name: "PETG",
    technology: "FDM",
    tagline: "Robuste et résistant à l'eau",
    description:
      "Plus résistant aux chocs et à l'humidité que le PLA, légèrement flexible. Parfait pour les pièces fonctionnelles et l'extérieur.",
    pricePerCm3Cents: 15,
    properties: { strength: 4, flexibility: 2, heatResistance: 3, detail: 3 },
    maxTemperatureC: 75,
    leadTimeDays: 3,
    colors: ["black", "white", "grey", "blue", "translucent"],
    finishes: ["raw", "sanded", "primed", "painted"],
    useCases: ["Pièces fonctionnelles", "Boîtiers", "Usage extérieur", "Supports"],
  },
  {
    id: "abs",
    name: "ABS",
    technology: "FDM",
    tagline: "Tenue en température",
    description:
      "Résistant aux chocs et à la chaleur, usinable et collable. Le choix des pièces techniques et des boîtiers exposés à la chaleur.",
    pricePerCm3Cents: 16,
    properties: { strength: 4, flexibility: 2, heatResistance: 4, detail: 3 },
    maxTemperatureC: 95,
    leadTimeDays: 4,
    colors: ["black", "white", "grey", "red"],
    finishes: ["raw", "sanded", "primed", "painted"],
    useCases: ["Pièces automobiles", "Boîtiers électroniques", "Gabarits", "Outillage"],
  },
  {
    id: "tpu",
    name: "TPU",
    technology: "FDM",
    tagline: "Flexible comme du caoutchouc",
    description:
      "Élastomère souple (Shore 95A) qui absorbe les chocs et se déforme sans casser. Pour joints, coques, amortisseurs et poignées.",
    pricePerCm3Cents: 22,
    properties: { strength: 3, flexibility: 5, heatResistance: 2, detail: 2 },
    maxTemperatureC: 80,
    leadTimeDays: 4,
    colors: ["black", "white", "red", "blue", "translucent"],
    finishes: ["raw"],
    useCases: ["Joints", "Coques de protection", "Amortisseurs", "Poignées"],
  },
  {
    id: "resin",
    name: "Résine",
    technology: "SLA",
    tagline: "Le détail au micron près",
    description:
      "Stéréolithographie en couches de 50 µm. Surface lisse et détails très fins, idéale pour figurines, bijoux et modèles dentaires.",
    pricePerCm3Cents: 30,
    properties: { strength: 2, flexibility: 1, heatResistance: 2, detail: 5 },
    maxTemperatureC: 60,
    leadTimeDays: 4,
    colors: ["grey", "white", "black", "translucent"],
    finishes: ["raw", "sanded", "primed", "painted"],
    useCases: ["Figurines", "Bijoux", "Miniatures", "Modèles dentaires"],
  },
  {
    id: "nylon",
    name: "Nylon PA12",
    technology: "SLS",
    tagline: "Qualité industrielle",
    description:
      "Frittage laser de poudre sans supports : géométries complexes, pièces mobiles imbriquées et excellente résistance mécanique.",
    pricePerCm3Cents: 35,
    properties: { strength: 5, flexibility: 3, heatResistance: 4, detail: 4 },
    maxTemperatureC: 150,
    leadTimeDays: 6,
    colors: ["white", "black", "natural"],
    finishes: ["raw", "primed", "painted"],
    useCases: ["Pièces mécaniques", "Charnières", "Petites séries", "Drones"],
  },
] as const satisfies ReadonlyArray<MaterialDefinition>;

export type Material = (typeof MATERIALS)[number];
export type MaterialId = Material["id"];

export const MATERIAL_PROPERTY_LABELS = {
  strength: "Résistance",
  flexibility: "Flexibilité",
  heatResistance: "Tenue thermique",
  detail: "Niveau de détail",
} as const satisfies Record<keyof Material["properties"], string>;

export const URGENCIES = [
  {
    id: "standard",
    label: "Standard",
    description: "Expédition sous le délai indiqué pour le matériau",
    multiplier: 1,
  },
  {
    id: "express",
    label: "Express",
    description: "Fabrication prioritaire, expédition sous 48 h",
    multiplier: 1.5,
  },
] as const;

export type UrgencyId = (typeof URGENCIES)[number]["id"];

export const OBJECT_TYPES = [
  { id: "figurine", label: "Figurine" },
  { id: "mechanical", label: "Pièce mécanique" },
  { id: "decoration", label: "Décoration" },
  { id: "prototype", label: "Prototype" },
  { id: "other", label: "Autre" },
] as const;

export const DETAIL_LEVELS = [
  { id: "standard", label: "Standard", description: "Formes simples, tolérance de 0,5 mm" },
  { id: "high", label: "Élevé", description: "Détails visibles, textures et petits éléments" },
  { id: "ultra", label: "Très élevé", description: "Finesse maximale, idéal pour la résine" },
] as const;

export const BUDGETS = [
  { id: "lt50", label: "Moins de 50 €" },
  { id: "50-150", label: "50 – 150 €" },
  { id: "150-500", label: "150 – 500 €" },
  { id: "gt500", label: "Plus de 500 €" },
  { id: "unknown", label: "Je ne sais pas encore" },
] as const;

export const REQUEST_TYPES = {
  FILE_PRINT: "Impression de fichier",
  CUSTOM_DESIGN: "Création sur mesure",
} as const;

export type RequestType = keyof typeof REQUEST_TYPES;

type Identified = { readonly id: string };
type IdOf<T extends ReadonlyArray<Identified>> = T[number]["id"];

export function idsOf<T extends ReadonlyArray<Identified>>(list: T): [IdOf<T>, ...IdOf<T>[]] {
  return list.map((item) => item.id) as [IdOf<T>, ...IdOf<T>[]];
}

export function labelOf(list: ReadonlyArray<Identified & { readonly label: string }>, id: string | null): string {
  return list.find((item) => item.id === id)?.label ?? "—";
}

export function getMaterial(id: string | null): Material | undefined {
  return MATERIALS.find((material) => material.id === id);
}

export function getColor(id: string | null) {
  return COLORS.find((color) => color.id === id);
}
