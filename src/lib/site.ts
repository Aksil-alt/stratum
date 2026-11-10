export const siteConfig = {
  name: "Stratum",
  tagline: "Impression 3D à la demande",
  description:
    "Impression 3D professionnelle à partir de votre fichier ou modélisation sur mesure : PLA, PETG, ABS, TPU, résine et nylon. Devis rapide, fabrication en France.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  contact: {
    email: "contact@stratum3d.fr",
    phone: "+33 4 78 00 42 10",
    phoneHref: "tel:+33478004210",
    address: "12 rue des Ateliers, 69007 Lyon",
    hours: "Lun – Ven, 9h – 18h",
  },
  nav: [
    { href: "/upload", label: "Imprimer un fichier" },
    { href: "/demande", label: "Sur mesure" },
    { href: "/materiaux", label: "Matériaux" },
    { href: "/tarifs", label: "Tarifs" },
    { href: "/galerie", label: "Réalisations" },
    { href: "/contact", label: "Contact" },
  ],
} as const;

export function absoluteUrl(path: string): string {
  return new URL(path, siteConfig.url).toString();
}
