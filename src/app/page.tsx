import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { FaqSection } from "@/components/home/faq-section";
import { Hero } from "@/components/home/hero";
import { HowItWorks } from "@/components/home/how-it-works";
import { MaterialsSection } from "@/components/home/materials-section";
import { CtaBanner } from "@/components/shared/cta-banner";
import { SectionHeading } from "@/components/shared/section-heading";
import { GalleryGrid } from "@/components/showcase/gallery-grid";
import { Button } from "@/components/ui/button";
import { GALLERY_ITEMS } from "@/lib/gallery";

const HOME_GALLERY_SIZE = 6;

export default function HomePage() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <MaterialsSection />
      <section className="border-t py-20 sm:py-24">
        <div className="container-page">
          <SectionHeading
            eyebrow="Réalisations"
            title="Quelques pièces sorties de l'atelier"
            description="Prototypes, pièces de rechange, objets de décoration et figurines : un aperçu de ce que nous fabriquons chaque semaine."
          />
          <div className="mt-14">
            <GalleryGrid items={GALLERY_ITEMS.slice(0, HOME_GALLERY_SIZE)} />
          </div>
          <div className="mt-10 text-center">
            <Button asChild variant="outline" className="h-10 px-5">
              <Link href="/galerie">
                Voir toute la galerie <ArrowRight data-icon="inline-end" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
      <FaqSection />
      <CtaBanner />
    </>
  );
}
