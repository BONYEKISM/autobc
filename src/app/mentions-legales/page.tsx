import type { Metadata } from "next";
import { LegalPlaceholder } from "@/components/legal/legal-placeholder";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata: Metadata = { title: "Mentions légales" };

export default function LegalNoticePage() {
  return (
    <>
      <div className="h-20 bg-hero"><SiteHeader /></div>
      <LegalPlaceholder
        title="Mentions légales"
        updatedAt="1 décembre 2026"
        sections={[
          {
            title: "Éditeur du site",
            paragraphs: [
              "Le site est édité par AUTO BC, 32 Avenue Lebon, 93370 Montfermeil, France.",
              "SIREN : 938 012 374. Forme juridique, capital social, immatriculation, responsable de publication et numéro de TVA intracommunautaire : informations à confirmer auprès des documents officiels de l’entreprise.",
              "Téléphone : +33 6 05 64 34 24. E-mail : eric@autobc.com.",
            ],
          },
          {
            title: "Direction de la publication",
            paragraphs: ["Le directeur ou responsable de la publication doit être confirmé dans les informations officielles de l’entreprise."],
          },
          {
            title: "Hébergement",
            paragraphs: [
              "Le site est hébergé par Vercel Inc., 340 S Lemon Ave, Walnut, CA 91789, États-Unis.",
              "Les données applicatives sont stockées dans MongoDB Atlas et les images peuvent être hébergées par Cloudinary.",
            ],
          },
          {
            title: "Propriété intellectuelle",
            paragraphs: [
              "Les textes, marques, photographies, illustrations, éléments graphiques, structure et contenus du site sont protégés par les droits applicables.",
              "Toute reproduction ou exploitation non autorisée est interdite.",
            ],
          },
          {
            title: "Responsabilité",
            paragraphs: [
              "AUTO BC s’efforce de maintenir les informations à jour et exactes. Les caractéristiques, photographies et disponibilités des véhicules restent indicatives et doivent être confirmées avant engagement.",
            ],
          },
        ]}
      />
      <SiteFooter />
    </>
  );
}
