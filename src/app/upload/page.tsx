import type { Metadata } from "next";
import { PageHeader } from "@/components/shared/page-header";
import { UploadFlow } from "@/components/upload/upload-flow";

export const metadata: Metadata = {
  title: "Imprimer mon fichier 3D",
  description:
    "Déposez votre fichier STL, OBJ, 3MF, STEP ou PLY, visualisez-le en 3D, choisissez matériau et finition et obtenez une estimation immédiate.",
};

export default function UploadPage() {
  return (
    <>
      <PageHeader
        eyebrow="Impression de fichier"
        title="Imprimez votre modèle 3D"
        description="Déposez votre fichier pour le visualiser en 3D, choisissez vos options et obtenez une estimation instantanée. Un technicien valide ensuite votre devis sous 24 h."
      />
      <div className="container-page py-10 sm:py-14">
        <UploadFlow />
      </div>
    </>
  );
}
