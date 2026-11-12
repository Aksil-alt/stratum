"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { Controller, FormProvider, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { ReferenceImages } from "@/components/demande/reference-images";
import { ColorSwatches } from "@/components/forms/color-swatches";
import { ContactFields } from "@/components/forms/contact-fields";
import { FormField, FormFieldset, FormSection, fieldAria } from "@/components/forms/form-field";
import { OptionCards } from "@/components/forms/option-cards";
import { QuantityInput } from "@/components/forms/quantity-input";
import { reportSubmitError } from "@/components/forms/submit-request";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useUploadQueue } from "@/hooks/use-upload-queue";
import { BUDGETS, COLORS, DETAIL_LEVELS, MATERIALS, OBJECT_TYPES, getMaterial } from "@/lib/catalog";
import { postJson } from "@/lib/client/api";
import { MAX_REFERENCE_IMAGES } from "@/lib/files";
import { ANY_COLOR, MATERIAL_ADVICE, customDesignFormSchema, type CustomDesignFormValues } from "@/lib/validation";

const DESCRIPTION_MAX = 5000;

const DEFAULT_VALUES: CustomDesignFormValues = {
  description: "",
  objectType: "figurine",
  approxDimensions: "",
  material: MATERIAL_ADVICE,
  color: ANY_COLOR,
  detailLevel: "standard",
  budget: "unknown",
  quantity: 1,
  name: "",
  email: "",
  phone: "",
  consent: false,
  website: "",
};

export function CustomRequestForm() {
  const router = useRouter();
  const images = useUploadQueue({ kind: "REFERENCE_IMAGE", maxFiles: MAX_REFERENCE_IMAGES, onRejected: toast.error });

  const form = useForm<CustomDesignFormValues>({
    resolver: zodResolver(customDesignFormSchema),
    defaultValues: DEFAULT_VALUES,
    mode: "onTouched",
  });
  const { control, register, handleSubmit, setValue, setError, formState } = form;
  const [material, description] = useWatch({ control, name: ["material", "description"] });
  const materialColors = getMaterial(material)?.colors ?? COLORS.map((color) => color.id);

  const onSubmit = handleSubmit(async (values) => {
    if (images.isUploading) {
      toast.error("Des images sont encore en cours d'envoi", { description: "Patientez quelques secondes puis réessayez." });
      return;
    }
    if (images.hasErrors) {
      toast.error("Certaines images n'ont pas pu être envoyées", { description: "Réessayez ou retirez-les avant de valider." });
      return;
    }
    try {
      const { id } = await postJson<{ id: string }>("/api/requests", {
        ...values,
        type: "CUSTOM_DESIGN",
        referenceImageIds: images.uploadedIds,
      });
      router.push(`/confirmation/${id}`);
    } catch (error) {
      reportSubmitError(error, setError);
    }
  });

  const submitting = formState.isSubmitting || formState.isSubmitSuccessful;
  const { errors } = formState;

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} noValidate className="mx-auto max-w-3xl space-y-6">
        <FormSection title="Votre projet" description="Plus votre description est précise, plus notre devis sera juste.">
          <FormField
            id="description"
            label="Description du besoin"
            required
            error={errors.description?.message}
            hint={`${description.length} / ${DESCRIPTION_MAX} caractères · usage, contraintes, détails importants, pièces à assembler…`}
          >
            <Textarea
              rows={7}
              maxLength={DESCRIPTION_MAX}
              placeholder="Ex. : une figurine de mon chien assis, environ 12 cm de haut, d'après les photos jointes. Je souhaite la peindre moi-même."
              {...fieldAria("description", errors.description?.message, true)}
              {...register("description")}
            />
          </FormField>

          <div className="grid gap-5 sm:grid-cols-2">
            <Controller
              control={control}
              name="objectType"
              render={({ field }) => (
                <FormField id="objectType" label="Type d'objet" required error={errors.objectType?.message}>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="h-10 w-full" {...fieldAria("objectType", errors.objectType?.message)}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {OBJECT_TYPES.map((entry) => (
                        <SelectItem key={entry.id} value={entry.id}>
                          {entry.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
              )}
            />
            <FormField
              id="approxDimensions"
              label="Dimensions approximatives"
              required
              hint="Ex. : 12 × 8 × 5 cm, ou « tient dans la main »"
              error={errors.approxDimensions?.message}
            >
              <Input
                className="h-10"
                {...fieldAria("approxDimensions", errors.approxDimensions?.message, true)}
                {...register("approxDimensions")}
              />
            </FormField>
          </div>

          <Controller
            control={control}
            name="detailLevel"
            render={({ field }) => (
              <FormFieldset legend="Niveau de détail souhaité" id="detailLevel" required error={errors.detailLevel?.message}>
                <OptionCards
                  name="detailLevel"
                  value={field.value}
                  onChange={field.onChange}
                  className="sm:grid-cols-3"
                  options={DETAIL_LEVELS}
                />
              </FormFieldset>
            )}
          />

          <FormFieldset legend="Images de référence" id="referenceImages">
            <ReferenceImages items={images.items} onAdd={images.add} onRemove={images.remove} onRetry={images.retry} />
          </FormFieldset>
        </FormSection>

        <FormSection title="Fabrication" description="Pas d'idée arrêtée ? Laissez-nous vous conseiller.">
          <Controller
            control={control}
            name="material"
            render={({ field }) => (
              <FormFieldset legend="Matériau souhaité" id="material" required error={errors.material?.message}>
                <OptionCards
                  name="material"
                  value={field.value}
                  onChange={(value) => {
                    field.onChange(value);
                    setValue("color", ANY_COLOR);
                  }}
                  className="grid-cols-2 sm:grid-cols-4"
                  options={[
                    { id: MATERIAL_ADVICE, label: "Conseillez-moi", description: "Selon l'usage" },
                    ...MATERIALS.map((entry) => ({ id: entry.id, label: entry.name, description: entry.technology })),
                  ]}
                />
              </FormFieldset>
            )}
          />

          <Controller
            control={control}
            name="color"
            render={({ field }) => (
              <FormFieldset legend="Couleur souhaitée" id="color" required error={errors.color?.message}>
                <ColorSwatches name="color" value={field.value} onChange={field.onChange} colorIds={[ANY_COLOR, ...materialColors]} />
              </FormFieldset>
            )}
          />

          <div className="grid gap-5 sm:grid-cols-[auto_1fr]">
            <Controller
              control={control}
              name="quantity"
              render={({ field, fieldState }) => (
                <FormField id="quantity" label="Quantité" required error={fieldState.error?.message}>
                  <QuantityInput
                    id="quantity"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    invalid={Boolean(fieldState.error)}
                    describedBy={fieldState.error ? "quantity-error" : undefined}
                  />
                </FormField>
              )}
            />
            <Controller
              control={control}
              name="budget"
              render={({ field }) => (
                <FormField id="budget" label="Budget approximatif" required error={errors.budget?.message}>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="h-10 w-full" {...fieldAria("budget", errors.budget?.message)}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {BUDGETS.map((entry) => (
                        <SelectItem key={entry.id} value={entry.id}>
                          {entry.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormField>
              )}
            />
          </div>
        </FormSection>

        <FormSection title="Vos coordonnées" description="Nous revenons vers vous sous 48 h ouvrées avec une proposition.">
          <ContactFields />
        </FormSection>

        <Button type="submit" className="h-12 w-full text-base" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="animate-spin" data-icon="inline-start" />
              Envoi de votre demande…
            </>
          ) : (
            <>
              <Send data-icon="inline-start" />
              Envoyer ma demande de création
            </>
          )}
        </Button>
      </form>
    </FormProvider>
  );
}
