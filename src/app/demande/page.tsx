import { Lightbulb, MessagesSquare, PenTool } from "lucide-react";
import type { Metadata } from "next";
import { CustomRequestForm } from "@/components/demande/custom-request-form";
import { PageHeader } from "@/components/shared/page-header";

export const metadata: Metadata = {
  title: "Création 3D sur mesure",
  description:
    "Vous n'avez pas de fichier 3D ? Décrivez votre idée et joignez des images : notre équipe modélise et imprime votre objet sur mesure.",
};

const promises = [
  { icon: MessagesSquare, title: "Réponse sous 48 h", description: "Un modeleur étudie votre projet et vous propose un devis." },
  { icon: PenTool, title: "Validation du modèle", description: "Vous approuvez le rendu 3D avant toute impression." },
  { icon: Lightbulb, title: "Conseil inclus", description: "Matériau, finition, solidité : nous vous guidons." },
] as const;

export default function CustomRequestPage() {
  return (
    <>
      <PageHeader
        eyebrow="Création sur mesure"
        title="Pas de fichier ? Nous le créons pour vous"
        description="Décrivez l'objet dont vous rêvez, ajoutez des photos ou croquis : notre équipe de modélisation conçoit le fichier 3D puis l'imprime."
      />
      <div className="container-page py-10 sm:py-14">
        <ul className="mx-auto mb-10 grid max-w-3xl gap-4 sm:grid-cols-3">
          {promises.map((item) => (
            <li key={item.title} className="flex gap-3 rounded-2xl border bg-muted/30 p-4">
              <item.icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium">{item.title}</p>
                <p className="text-xs leading-relaxed text-muted-foreground">{item.description}</p>
              </div>
            </li>
          ))}
        </ul>
        <CustomRequestForm />
      </div>
    </>
  );
}
