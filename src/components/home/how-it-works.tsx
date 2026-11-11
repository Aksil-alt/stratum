import { ClipboardCheck, Package, SlidersHorizontal, UploadCloud } from "lucide-react";
import { FadeIn } from "@/components/shared/fade-in";
import { SectionHeading } from "@/components/shared/section-heading";

const steps = [
  {
    icon: UploadCloud,
    title: "Envoyez votre projet",
    description: "Déposez votre fichier 3D ou décrivez votre idée avec quelques images de référence.",
  },
  {
    icon: SlidersHorizontal,
    title: "Choisissez vos options",
    description: "Matériau, couleur, finition, quantité et délai : l'estimation se met à jour en direct.",
  },
  {
    icon: ClipboardCheck,
    title: "Validation par l'atelier",
    description: "Un technicien vérifie l'imprimabilité et vous envoie un devis définitif sous 24 h.",
  },
  {
    icon: Package,
    title: "Fabrication et livraison",
    description: "Impression, post-traitement et contrôle qualité, puis expédition soignée chez vous.",
  },
] as const;

export function HowItWorks() {
  return (
    <section className="border-y bg-muted/40 py-20 sm:py-24">
      <div className="container-page">
        <SectionHeading
          eyebrow="Comment ça marche"
          title="De votre écran à votre bureau en 4 étapes"
          description="Un processus simple et transparent, que vous ayez déjà un modèle ou seulement une idée."
        />
        <ol className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li key={step.title}>
              <FadeIn delay={index * 0.08} className="relative h-full rounded-2xl border bg-card p-6">
                <span className="absolute top-5 right-5 font-mono text-sm text-muted-foreground" aria-hidden="true">
                  0{index + 1}
                </span>
                <span className="flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground">
                  <step.icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 font-semibold">
                  <span className="sr-only">Étape {index + 1} : </span>
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.description}</p>
              </FadeIn>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
