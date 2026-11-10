import { z } from "zod";
import {
  BUDGETS,
  COLORS,
  DETAIL_LEVELS,
  FINISHES,
  MATERIALS,
  OBJECT_TYPES,
  URGENCIES,
  getMaterial,
  idsOf,
} from "@/lib/catalog";
import { MAX_REFERENCE_IMAGES } from "@/lib/files";

export const MATERIAL_ADVICE = "advice";
export const ANY_COLOR = "any";

const name = z
  .string()
  .trim()
  .min(2, "Indiquez votre nom (2 caractères minimum).")
  .max(100, "100 caractères maximum.");

const email = z.email("Adresse email invalide.").trim().max(200, "200 caractères maximum.");

const phone = z
  .string()
  .trim()
  .max(30, "Numéro trop long.")
  .refine((value) => value === "" || /^\+?[\d\s.()-]{6,}$/.test(value), "Numéro de téléphone invalide.");

const consent = z.boolean().refine((value) => value, "Vous devez accepter pour envoyer votre demande.");

const honeypot = z.string().max(0);

const quantity = z
  .number("Indiquez une quantité.")
  .int("La quantité doit être un nombre entier.")
  .min(1, "Minimum 1 pièce.")
  .max(1000, "Au-delà de 1000 pièces, contactez-nous directement.");

const notes = z.string().trim().max(2000, "2000 caractères maximum.");

const contactFields = { name, email, phone, consent, website: honeypot };

export const filePrintFormSchema = z
  .object({
    material: z.enum(idsOf(MATERIALS), "Choisissez un matériau."),
    color: z.enum(idsOf(COLORS), "Choisissez une couleur."),
    finish: z.enum(idsOf(FINISHES), "Choisissez une finition."),
    urgency: z.enum(idsOf(URGENCIES), "Choisissez un délai."),
    quantity,
    notes,
    ...contactFields,
  })
  .superRefine((data, context) => {
    const material = getMaterial(data.material);
    if (!material) return;
    if (!(material.colors as ReadonlyArray<string>).includes(data.color)) {
      context.addIssue({ code: "custom", path: ["color"], message: `Couleur indisponible en ${material.name}.` });
    }
    if (!(material.finishes as ReadonlyArray<string>).includes(data.finish)) {
      context.addIssue({ code: "custom", path: ["finish"], message: `Finition indisponible en ${material.name}.` });
    }
  });

export type FilePrintFormValues = z.infer<typeof filePrintFormSchema>;

export const modelMetricsSchema = z.object({
  volumeCm3: z.number().positive().max(1_000_000),
  sizeXMm: z.number().positive().max(10_000),
  sizeYMm: z.number().positive().max(10_000),
  sizeZMm: z.number().positive().max(10_000),
});

export type ModelMetrics = z.infer<typeof modelMetricsSchema>;

export const customDesignFormSchema = z.object({
  description: z
    .string()
    .trim()
    .min(30, "Décrivez votre projet en au moins 30 caractères pour que nous puissions l'estimer.")
    .max(5000, "5000 caractères maximum."),
  objectType: z.enum(idsOf(OBJECT_TYPES), "Choisissez un type d'objet."),
  approxDimensions: z
    .string()
    .trim()
    .min(1, "Indiquez des dimensions approximatives (ex. 10 × 5 × 3 cm).")
    .max(120, "120 caractères maximum."),
  material: z.enum([MATERIAL_ADVICE, ...idsOf(MATERIALS)], "Choisissez un matériau."),
  color: z.enum([ANY_COLOR, ...idsOf(COLORS)], "Choisissez une couleur."),
  detailLevel: z.enum(idsOf(DETAIL_LEVELS), "Choisissez un niveau de détail."),
  budget: z.enum(idsOf(BUDGETS), "Choisissez une fourchette de budget."),
  quantity,
  ...contactFields,
});

export type CustomDesignFormValues = z.infer<typeof customDesignFormSchema>;

const fileId = z.cuid("Identifiant de fichier invalide.");

export const filePrintRequestSchema = filePrintFormSchema.safeExtend({
  type: z.literal("FILE_PRINT"),
  fileId,
  metrics: modelMetricsSchema.nullable(),
});

export const customDesignRequestSchema = customDesignFormSchema.extend({
  type: z.literal("CUSTOM_DESIGN"),
  referenceImageIds: z
    .array(fileId)
    .max(MAX_REFERENCE_IMAGES, `${MAX_REFERENCE_IMAGES} images maximum.`)
    .refine((list) => new Set(list).size === list.length, "Images en double."),
});

export const createRequestSchema = z.discriminatedUnion("type", [filePrintRequestSchema, customDesignRequestSchema]);

export type CreateRequestPayload = z.infer<typeof createRequestSchema>;

export const contactMessageSchema = z.object({
  name,
  email,
  subject: z.string().trim().min(3, "Indiquez un objet.").max(150, "150 caractères maximum."),
  message: z
    .string()
    .trim()
    .min(20, "Votre message doit contenir au moins 20 caractères.")
    .max(5000, "5000 caractères maximum."),
  consent,
  website: honeypot,
});

export type ContactMessageValues = z.infer<typeof contactMessageSchema>;
