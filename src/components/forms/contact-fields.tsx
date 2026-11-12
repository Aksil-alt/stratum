"use client";

import { Controller, useFormContext } from "react-hook-form";
import { FieldError, FormField, fieldAria } from "@/components/forms/form-field";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ContactShape = {
  name: string;
  email: string;
  phone: string;
  consent: boolean;
  website: string;
};

export function ContactFields({ withPhone = true }: { withPhone?: boolean }) {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<ContactShape>();

  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="name" label="Nom complet" required error={errors.name?.message}>
          <Input autoComplete="name" className="h-10" {...fieldAria("name", errors.name?.message)} {...register("name")} />
        </FormField>
        <FormField id="email" label="Email" required error={errors.email?.message}>
          <Input
            type="email"
            autoComplete="email"
            inputMode="email"
            className="h-10"
            {...fieldAria("email", errors.email?.message)}
            {...register("email")}
          />
        </FormField>
      </div>
      {withPhone && (
        <FormField id="phone" label="Téléphone" hint="Facultatif, utile si nous avons une question rapide." error={errors.phone?.message}>
          <Input
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            className="h-10"
            {...fieldAria("phone", errors.phone?.message, true)}
            {...register("phone")}
          />
        </FormField>
      )}

      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="website">Site web</label>
        <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <div>
        <Controller
          control={control}
          name="consent"
          render={({ field }) => (
            <div className="flex items-start gap-3">
              <Checkbox
                id="consent"
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(checked === true)}
                onBlur={field.onBlur}
                ref={field.ref}
                aria-invalid={errors.consent ? true : undefined}
                aria-describedby={errors.consent ? "consent-error" : undefined}
                className="mt-0.5"
              />
              <Label htmlFor="consent" className="text-sm leading-snug font-normal text-muted-foreground">
                J&apos;accepte que mes informations soient utilisées pour traiter ma demande et me recontacter. Elles ne sont
                jamais revendues ni partagées.
              </Label>
            </div>
          )}
        />
        <FieldError id="consent" error={errors.consent?.message} />
      </div>
    </div>
  );
}
