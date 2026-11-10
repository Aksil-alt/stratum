import type { ShowcaseModelId } from "@/components/showcase/geometries";

export const GALLERY_CATEGORIES = [
  { id: "decoration", label: "Décoration" },
  { id: "mechanical", label: "Mécanique" },
  { id: "figurine", label: "Figurines" },
  { id: "prototype", label: "Prototypes" },
] as const;

export type GalleryCategoryId = (typeof GALLERY_CATEGORIES)[number]["id"];

export type GalleryItem = {
  id: string;
  title: string;
  category: GalleryCategoryId;
  model: ShowcaseModelId;
  color: string;
  material: string;
  finish: string;
  size: string;
  description: string;
};

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "vase-ondule",
    title: "Vase ondulé",
    category: "decoration",
    model: "vase",
    color: "#2f8f9d",
    material: "PLA soyeux",
    finish: "Brut",
    size: "120 × 120 × 240 mm",
    description: "Vase en mode spirale, une seule paroi continue de 0,8 mm, imprimé en 6 heures.",
  },
  {
    id: "engrenage-pa12",
    title: "Engrenage de réducteur",
    category: "mechanical",
    model: "gear",
    color: "#e9e4d8",
    material: "Nylon PA12",
    finish: "Brut",
    size: "Ø 64 × 12 mm",
    description: "Pignon 18 dents pour un réducteur de convoyeur, monté sans reprise d'usinage.",
  },
  {
    id: "equerre-renfort",
    title: "Équerre de renfort",
    category: "mechanical",
    model: "bracket",
    color: "#3b3f46",
    material: "PETG",
    finish: "Brut",
    size: "80 × 60 × 35 mm",
    description: "Support d'étagère avec nervure, série de 40 pièces livrée en 4 jours.",
  },
  {
    id: "roi-echecs",
    title: "Jeu d'échecs sur mesure",
    category: "figurine",
    model: "chessKing",
    color: "#d9d4cc",
    material: "Résine",
    finish: "Peint",
    size: "Ø 34 × 92 mm",
    description: "Pièces modélisées d'après les croquis du client, couches de 50 µm et vernis satiné.",
  },
  {
    id: "sculpture-parametrique",
    title: "Sculpture paramétrique",
    category: "decoration",
    model: "knot",
    color: "#f08a24",
    material: "PLA",
    finish: "Poncé",
    size: "150 × 150 × 70 mm",
    description: "Nœud torique généré par algorithme pour une exposition de design génératif.",
  },
  {
    id: "boitier-capteur",
    title: "Boîtier de capteur IoT",
    category: "prototype",
    model: "enclosure",
    color: "#5b6573",
    material: "ABS",
    finish: "Poncé",
    size: "110 × 40 × 70 mm",
    description: "Prototype de boîtier ventilé avec passe-câble, trois itérations en une semaine.",
  },
  {
    id: "joint-tpu",
    title: "Joint d'étanchéité",
    category: "mechanical",
    model: "seal",
    color: "#c2412d",
    material: "TPU 95A",
    finish: "Brut",
    size: "Ø 48 × 11 mm",
    description: "Joint torique de remplacement pour une machine dont la pièce n'est plus fabriquée.",
  },
  {
    id: "buste-low-poly",
    title: "Buste low-poly",
    category: "figurine",
    model: "bust",
    color: "#f4f4f2",
    material: "PLA mat",
    finish: "Apprêté",
    size: "90 × 70 × 130 mm",
    description: "Buste stylisé conçu par notre équipe à partir de trois photos de référence.",
  },
  {
    id: "maquette-architecture",
    title: "Maquette d'architecture",
    category: "prototype",
    model: "architecture",
    color: "#ecebe6",
    material: "PLA blanc",
    finish: "Poncé",
    size: "200 × 160 × 230 mm",
    description: "Maquette au 1/500 d'un îlot urbain pour un concours d'architecture.",
  },
];
