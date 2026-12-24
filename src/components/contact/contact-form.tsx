"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { ContactFields } from "@/components/forms/contact-fields";
import { FormField, fieldAria } from "@/components/forms/form-field";
import { reportSubmitError } from "@/components/forms/submit-request";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { postJson } from "@/lib/client/api";
import { contactMessageSchema, type ContactMessageValues } from "@/lib/validation";

const DEFAULT_VALUES: ContactMessageValues = {
  name: "",
  email: "",
  subject: "",
  message: "",
  consent: false,
  website: "",
};

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const form = useForm<ContactMessageValues>({
    resolver: zodResolver(contactMessageSchema),
    defaultValues: DEFAULT_VALUES,
    mode: "onTouched",
  });
  const { register, handleSubmit, setError, reset, formState } = form;

  const onSubmit = handleSubmit(async (values) => {
    try {
      await postJson("/api/contact", values);
      setSent(true);
      reset(DEFAULT_VALUES);
    } catch (error) {
      reportSubmitError(error, setError);
    }
  });

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-2xl border bg-card p-10 text-center" role="status">
        <span className="flex size-12 items-center justify-center rounded-full bg-success/15 text-success">
          <CheckCircle2 className="size-6" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-lg font-semibold">Message enregistré</h2>
          <p className="mt-1 text-sm text-muted-foreground">Merci ! Ce site est une démonstration : votre message est bien arrivé, mais personne n&apos;y répondra.</p>
        </div>
        <Button variant="outline" onClick={() => setSent(false)}>
          Envoyer un autre message
        </Button>
      </div>
    );
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-2xl border bg-card p-5 sm:p-6">
        <FormField id="subject" label="Objet" required error={formState.errors.subject?.message}>
          <Input className="h-10" {...fieldAria("subject", formState.errors.subject?.message)} {...register("subject")} />
        </FormField>
        <FormField id="message" label="Message" required error={formState.errors.message?.message}>
          <Textarea rows={6} {...fieldAria("message", formState.errors.message?.message)} {...register("message")} />
        </FormField>
        <ContactFields withPhone={false} />
        <Button type="submit" className="h-11 w-full text-base" disabled={formState.isSubmitting}>
          {formState.isSubmitting ? (
            <>
              <Loader2 className="animate-spin" data-icon="inline-start" />
              Envoi…
            </>
          ) : (
            <>
              <Send data-icon="inline-start" />
              Envoyer le message
            </>
          )}
        </Button>
      </form>
    </FormProvider>
  );
}
