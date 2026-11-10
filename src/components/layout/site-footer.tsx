import { Clock, Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { siteConfig } from "@/lib/site";

const footerLinks = [
  {
    title: "Services",
    links: [
      { href: "/upload", label: "Impression de fichier 3D" },
      { href: "/demande", label: "Modélisation sur mesure" },
      { href: "/tarifs", label: "Tarifs et délais" },
    ],
  },
  {
    title: "Ressources",
    links: [
      { href: "/materiaux", label: "Guide des matériaux" },
      { href: "/galerie", label: "Nos réalisations" },
      { href: "/#faq", label: "Questions fréquentes" },
      { href: "/contact", label: "Nous contacter" },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t bg-muted/40">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            Atelier d&apos;impression 3D à Lyon. Du prototype unique à la petite série, nous fabriquons vos pièces en
            FDM, résine et SLS avec un contrôle qualité manuel.
          </p>
        </div>

        {footerLinks.map((group) => (
          <div key={group.title}>
            <h2 className="text-sm font-semibold">{group.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div>
          <h2 className="text-sm font-semibold">Contact</h2>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li className="flex gap-2.5">
              <Mail className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <a href={`mailto:${siteConfig.contact.email}`} className="hover:text-foreground">
                {siteConfig.contact.email}
              </a>
            </li>
            <li className="flex gap-2.5">
              <Phone className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <a href={siteConfig.contact.phoneHref} className="hover:text-foreground">
                {siteConfig.contact.phone}
              </a>
            </li>
            <li className="flex gap-2.5">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>{siteConfig.contact.address}</span>
            </li>
            <li className="flex gap-2.5">
              <Clock className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>{siteConfig.contact.hours}</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}. Tous droits réservés.
          </p>
          <p>Fabriqué avec soin à Lyon, expédié partout en France et en Europe.</p>
        </div>
      </div>
    </footer>
  );
}
