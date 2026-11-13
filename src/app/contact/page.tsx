import { Clock, Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/contact/contact-form";
import { PageHeader } from "@/components/shared/page-header";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Une question sur un projet d'impression 3D ? Contactez l'atelier Stratum par email, téléphone ou formulaire.",
};

const channels = [
  { icon: Mail, label: "Email", value: siteConfig.contact.email, href: `mailto:${siteConfig.contact.email}` },
  { icon: Phone, label: "Téléphone", value: siteConfig.contact.phone, href: siteConfig.contact.phoneHref },
  { icon: MapPin, label: "Atelier", value: siteConfig.contact.address, href: null },
  { icon: Clock, label: "Horaires", value: siteConfig.contact.hours, href: null },
] as const;

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Parlons de votre projet"
        description="Une question technique, un projet de série ou un besoin particulier ? Notre équipe vous répond en général dans la journée."
      />
      <div className="container-page grid gap-10 py-10 sm:py-14 lg:grid-cols-[1fr_1.5fr]">
        <aside className="space-y-4">
          {channels.map((channel) => (
            <div key={channel.label} className="flex gap-4 rounded-2xl border bg-card p-5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                <channel.icon className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm text-muted-foreground">{channel.label}</p>
                {channel.href ? (
                  <a href={channel.href} className="font-medium hover:text-primary">
                    {channel.value}
                  </a>
                ) : (
                  <p className="font-medium">{channel.value}</p>
                )}
              </div>
            </div>
          ))}
          <p className="rounded-2xl border border-dashed p-5 text-sm text-muted-foreground">
            Pour un devis, utilisez plutôt nos formulaires dédiés :{" "}
            <Link href="/upload" className="font-medium text-primary hover:underline">
              impression de fichier
            </Link>{" "}
            ou{" "}
            <Link href="/demande" className="font-medium text-primary hover:underline">
              création sur mesure
            </Link>
            . Vous obtiendrez une estimation immédiate et un suivi par référence.
          </p>
        </aside>
        <ContactForm />
      </div>
    </>
  );
}
