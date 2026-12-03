import type { Metadata } from "next";
import { LegalPlaceholder } from "@/components/legal/legal-placeholder";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata: Metadata = { title: "Politique de confidentialité" };

export default function PrivacyPolicyPage() {
  return (
    <>
      <div className="h-20 bg-hero"><SiteHeader /></div>
      <LegalPlaceholder
        title="Politique de confidentialité"
        updatedAt="1 décembre 2026"
        sections={[
          { title: "Responsable du traitement", paragraphs: ["AUTO BC, 32 Avenue Lebon, 93370 Montfermeil, France, est responsable des données collectées via ce site.", "Contact données personnelles : eric@autobc.com."] },
          { title: "Données collectées", items: ["Nom, e-mail, téléphone et message transmis via les formulaires.", "Informations relatives à une demande de véhicule.", "Données techniques nécessaires à la sécurité et au fonctionnement.", "Identité, e-mail, rôle et date de connexion des utilisateurs administrateurs."] },
          { title: "Finalités", items: ["Répondre aux demandes et assurer le suivi commercial.", "Gérer les véhicules, clients, ventes, demandes et factures.", "Sécuriser les comptes administrateurs et prévenir les abus.", "Respecter les obligations comptables et légales applicables."] },
          { title: "Destinataires", paragraphs: ["Les données sont accessibles aux personnes habilitées d’AUTO BC et aux prestataires techniques nécessaires : Vercel, MongoDB Atlas, Cloudinary, fournisseur d’e-mail ou de facturation le cas échéant."] },
          { title: "Durée de conservation", paragraphs: ["Les données de contact sont conservées le temps nécessaire au traitement et au suivi de la demande. Les données comptables et factures sont conservées selon les durées légales applicables."] },
          { title: "Vos droits", paragraphs: ["Vous disposez des droits d’accès, rectification, effacement, opposition, limitation et portabilité. Vous pouvez les exercer à eric@autobc.com. Une réclamation peut être adressée à la CNIL."] },
          { title: "Sécurité", paragraphs: ["AUTO BC met en œuvre des mesures techniques adaptées, notamment l’authentification, les contrôles d’accès et des échanges sécurisés. Aucun système informatique n’est totalement invulnérable."] },
        ]}
      />
      <SiteFooter />
    </>
  );
}
