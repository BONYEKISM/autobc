import type { Metadata } from "next";
import { LegalPlaceholder } from "@/components/legal/legal-placeholder";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata: Metadata = { title: "Gestion des cookies" };

export default function CookieManagementPage() {
  return (
    <>
      <div className="h-20 bg-hero"><SiteHeader /></div>
      <LegalPlaceholder
        title="Gestion des cookies"
        updatedAt="1 décembre 2026"
        sections={[
          { title: "Qu’est-ce qu’un cookie ?", paragraphs: ["Un cookie est un petit fichier enregistré sur le terminal lors de la consultation d’un site. Il peut maintenir une session, mémoriser une préférence ou contribuer à la sécurité."] },
          { title: "Cookies utilisés", items: ["Cookie ou jeton de session nécessaire à l’authentification administrateur.", "Stockages techniques strictement nécessaires au fonctionnement du navigateur ou de l’application.", "Aucun outil publicitaire ou de mesure d’audience tiers identifié dans cette version du site."] },
          { title: "Base légale", paragraphs: ["Les cookies strictement nécessaires au fonctionnement ou à la sécurité peuvent être déposés sans consentement préalable. Tout cookie optionnel ajouté ultérieurement devra faire l’objet d’une information claire et d’un consentement conforme à la réglementation."] },
          { title: "Gestion depuis le navigateur", paragraphs: ["Vous pouvez consulter, bloquer ou supprimer les cookies depuis les paramètres de votre navigateur (Chrome, Firefox, Safari, Edge ou Brave). Le blocage des cookies nécessaires peut empêcher l’accès à l’espace administrateur."] },
          { title: "Durée", paragraphs: ["Les cookies de session sont supprimés lors de la déconnexion ou selon la configuration du fournisseur. Les autres stockages techniques sont conservés uniquement pendant la durée nécessaire à leur finalité."] },
        ]}
      />
      <SiteFooter />
    </>
  );
}
