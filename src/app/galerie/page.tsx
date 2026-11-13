import type { Metadata } from "next";
import { CtaBanner } from "@/components/shared/cta-banner";
import { PageHeader } from "@/components/shared/page-header";
import { GalleryGrid } from "@/components/showcase/gallery-grid";
import { GALLERY_ITEMS } from "@/lib/gallery";

export const metadata: Metadata = {
  title: "Réalisations",
  description: "Découvrez des pièces imprimées en 3D par l'atelier Stratum : prototypes, pièces mécaniques, figurines et objets de décoration.",
};

export default function GalleryPage() {
  return (
    <>
      <PageHeader
        eyebrow="Réalisations"
        title="Sorties de nos imprimantes"
        description="Une sélection de projets récents, du prototype industriel à la figurine peinte à la main. Chaque modèle ci-dessous est rendu en 3D temps réel."
      />
      <section className="container-page py-12 sm:py-16">
        <GalleryGrid items={GALLERY_ITEMS} filterable />
      </section>
      <CtaBanner />
    </>
  );
}
