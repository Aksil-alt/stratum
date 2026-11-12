"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Controller, FormProvider, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { ColorSwatches } from "@/components/forms/color-swatches";
import { ContactFields } from "@/components/forms/contact-fields";
import { FileDropzone } from "@/components/forms/file-dropzone";
import { FormField, FormFieldset, FormSection, fieldAria } from "@/components/forms/form-field";
import { OptionCards } from "@/components/forms/option-cards";
import { QuantityInput } from "@/components/forms/quantity-input";
import { reportSubmitError } from "@/components/forms/submit-request";
import { ModelPanel, type ModelState } from "@/components/upload/model-panel";
import { PriceEstimate } from "@/components/upload/price-estimate";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useUploadQueue } from "@/hooks/use-upload-queue";
import { COLORS, FINISHES, MATERIALS, URGENCIES, getMaterial } from "@/lib/catalog";
import { errorMessage, postJson } from "@/lib/client/api";
import { formatPrice } from "@/lib/format";
import { filePrintFormSchema, type FilePrintFormValues } from "@/lib/validation";

const DEFAULT_VALUES: FilePrintFormValues = {
  material: "pla",
  color: "white",
  finish: "raw",
  urgency: "standard",
  quantity: 1,
  notes: "",
  name: "",
  email: "",
  phone: "",
  consent: false,
  website: "",
};

export function UploadFlow() {
  const router = useRouter();
  const [modelState, setModelState] = useState<ModelState | null>(null);
  const parseToken = useRef(0);
  const queue = useUploadQueue({ kind: "MODEL", maxFiles: 1, onRejected: toast.error });
  const item = queue.items[0];

  const form = useForm<FilePrintFormValues>({
    resolver: zodResolver(filePrintFormSchema),
    defaultValues: DEFAULT_VALUES,
    mode: "onTouched",
  });
  const { control, register, handleSubmit, setValue, getValues, setError, formState } = form;
  const [material, color, finish, urgency, quantity] = useWatch({
    control,
    name: ["material", "color", "finish", "urgency", "quantity"],
  });
  const selectedMaterial = getMaterial(material) ?? MATERIALS[0];

  useEffect(() => {
    const colors: ReadonlyArray<string> = selectedMaterial.colors;
    const finishes: ReadonlyArray<string> = selectedMaterial.finishes;
    if (!colors.includes(getValues("color"))) setValue("color", selectedMaterial.colors[0], { shouldValidate: true });
    if (!finishes.includes(getValues("finish"))) setValue("finish", selectedMaterial.finishes[0], { shouldValidate: true });
  }, [selectedMaterial, getValues, setValue]);

  const disposeModel = useCallback(() => {
    setModelState((current) => {
      if (current?.status === "ready") current.model.geometry.dispose();
      return null;
    });
  }, []);

  useEffect(() => disposeModel, [disposeModel]);

  const handleFiles = (files: File[]) => {
    const [file] = files;
    if (!file) return;
    queue.clear();
    disposeModel();
    const [accepted] = queue.add([file]);
    if (!accepted) return;

    const token = ++parseToken.current;
    setModelState({ status: "parsing" });
    import("@/lib/client/model-loader")
      .then(async ({ loadModel, ModelParseError }) => {
        try {
          return await loadModel(file);
        } catch (error) {
          throw new Error(error instanceof ModelParseError ? error.message : "Le fichier n'a pas pu être lu.");
        }
      })
      .then((model) => {
        if (token === parseToken.current) setModelState({ status: "ready", model });
        else model.geometry.dispose();
      })
      .catch((error: unknown) => {
        if (token !== parseToken.current) return;
        setModelState({ status: "error", message: errorMessage(error) });
      });
  };

  const handleReplace = () => {
    parseToken.current++;
    queue.clear();
    disposeModel();
  };

  const metrics = modelState?.status === "ready" ? modelState.model.metrics : null;

  const onSubmit = handleSubmit(async (values) => {
    const fileId = item?.uploaded?.id;
    if (!fileId) {
      toast.error("Votre fichier n'est pas encore envoyé", { description: "Patientez la fin de l'envoi ou réessayez." });
      return;
    }
    try {
      const { id } = await postJson<{ id: string }>("/api/requests", { ...values, type: "FILE_PRINT", fileId, metrics });
      router.push(`/confirmation/${id}`);
    } catch (error) {
      reportSubmitError(error, setError);
    }
  });

  if (!item || !modelState) {
    return (
      <FileDropzone
        kind="MODEL"
        title="Glissez-déposez votre fichier 3D ici"
        hint="STL, OBJ, 3MF, STEP, STP ou PLY · 50 Mo maximum"
        buttonLabel="Parcourir mes fichiers"
        onFiles={handleFiles}
      />
    );
  }

  const colorHex = COLORS.find((entry) => entry.id === color)?.hex ?? COLORS[1].hex;
  const submitting = formState.isSubmitting || formState.isSubmitSuccessful;

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} noValidate className="grid items-start gap-8 lg:grid-cols-[1.25fr_1fr]">
        <div className="space-y-4 lg:sticky lg:top-24">
          <ModelPanel
            item={item}
            modelState={modelState}
            colorHex={colorHex}
            onReplace={handleReplace}
            onRetryUpload={() => queue.retry(item.key)}
          />
          <div className="hidden lg:block">
            <PriceEstimate metrics={metrics} material={material} finish={finish} urgency={urgency} quantity={quantity} />
          </div>
        </div>

        <div className="space-y-6">
          <FormSection title="Options d'impression" description="L'aperçu et l'estimation se mettent à jour en direct.">
            <Controller
              control={control}
              name="material"
              render={({ field }) => (
                <FormFieldset legend="Matériau" id="material" required error={formState.errors.material?.message}>
                  <OptionCards
                    name="material"
                    value={field.value}
                    onChange={field.onChange}
                    className="sm:grid-cols-2"
                    options={MATERIALS.map((entry) => ({
                      id: entry.id,
                      label: entry.name,
                      description: entry.tagline,
                      aside: <span className="text-xs text-muted-foreground">{formatPrice(entry.pricePerCm3Cents)}/cm³</span>,
                    }))}
                  />
                </FormFieldset>
              )}
            />

            <Controller
              control={control}
              name="color"
              render={({ field }) => (
                <FormFieldset legend="Couleur" id="color" required error={formState.errors.color?.message}>
                  <ColorSwatches name="color" value={field.value} onChange={field.onChange} colorIds={selectedMaterial.colors} />
                </FormFieldset>
              )}
            />

            <Controller
              control={control}
              name="finish"
              render={({ field }) => (
                <FormFieldset legend="Finition" id="finish" required error={formState.errors.finish?.message}>
                  <OptionCards
                    name="finish"
                    value={field.value}
                    onChange={field.onChange}
                    className="sm:grid-cols-2"
                    options={FINISHES.map((entry) => ({
                      id: entry.id,
                      label: entry.label,
                      description: entry.description,
                      disabled: !(selectedMaterial.finishes as ReadonlyArray<string>).includes(entry.id),
                    }))}
                  />
                </FormFieldset>
              )}
            />

            <div className="grid gap-6 sm:grid-cols-[auto_1fr]">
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
                name="urgency"
                render={({ field }) => (
                  <FormFieldset legend="Délai" id="urgency" required error={formState.errors.urgency?.message}>
                    <OptionCards
                      name="urgency"
                      value={field.value}
                      onChange={field.onChange}
                      className="grid-cols-2"
                      options={URGENCIES.map((entry) => ({
                        id: entry.id,
                        label: entry.label,
                        description: entry.multiplier > 1 ? `+${Math.round((entry.multiplier - 1) * 100)} %` : "Inclus",
                      }))}
                    />
                  </FormFieldset>
                )}
              />
            </div>

            <FormField
              id="notes"
              label="Notes pour l'atelier"
              hint="Échelle, orientation, tolérances, usage prévu… (facultatif)"
              error={formState.errors.notes?.message}
            >
              <Textarea rows={4} {...fieldAria("notes", formState.errors.notes?.message, true)} {...register("notes")} />
            </FormField>
          </FormSection>

          <FormSection title="Vos coordonnées" description="Pour vous envoyer le devis définitif.">
            <ContactFields />
          </FormSection>

          <div className="lg:hidden">
            <PriceEstimate metrics={metrics} material={material} finish={finish} urgency={urgency} quantity={quantity} />
          </div>

          <Button type="submit" className="h-12 w-full text-base" disabled={submitting || item.status !== "done"}>
            {submitting ? (
              <>
                <Loader2 className="animate-spin" data-icon="inline-start" />
                Envoi de votre demande…
              </>
            ) : item.status === "uploading" ? (
              <>
                <Loader2 className="animate-spin" data-icon="inline-start" />
                Envoi du fichier… {item.progress} %
              </>
            ) : (
              <>
                <Send data-icon="inline-start" />
                Envoyer ma demande
              </>
            )}
          </Button>
          {item.status === "error" && (
            <p className="text-center text-sm text-destructive">Renvoyez votre fichier pour pouvoir valider la demande.</p>
          )}
        </div>
      </form>
    </FormProvider>
  );
}
