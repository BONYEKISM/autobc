import type { Metadata } from "next";
import { LegalPlaceholder } from "@/components/legal/legal-placeholder";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata: Metadata = { title: "Conditions générales de vente" };

export default function TermsPage() {
  return (
    <>
      <div className="h-20 bg-hero"><SiteHeader /></div>
      <LegalPlaceholder
        title="Conditions générales de vente"
        updatedAt="1 décembre 2026"
        sections={[
          { title: "Objet", paragraphs: ["Les présentes conditions encadrent les demandes de véhicules, réservations, ventes, livraisons et prestations d’export proposées par AUTO BC. Toute commande fait l’objet d’une confirmation écrite précisant les éléments convenus."] },
          { title: "Informations sur les véhicules", paragraphs: ["Les prix, photographies, kilomètres, équipements, descriptions et disponibilités sont communiqués à titre indicatif. Chaque véhicule doit être vérifié avant validation de l’achat ou du paiement."] },
          { title: "Prix", paragraphs: ["Les prix sont indiqués dans la devise prévue sur le devis ou la facture. Les taxes, frais de transport, formalités, immatriculation ou frais d’export ne sont inclus que lorsqu’ils sont expressément mentionnés."] },
          { title: "Commande et réservation", items: ["Une demande ou une prise de contact ne vaut pas vente définitive.", "Une réservation peut nécessiter un acompte selon les conditions écrites remises au client.", "Les modalités de restitution d’un acompte sont définies avant paiement.", "Une commande peut être refusée en cas d’impossibilité de paiement, d’information incomplète ou d’indisponibilité."] },
          { title: "Paiement", paragraphs: ["Les moyens de paiement, échéances et frais éventuels sont indiqués dans le devis ou la facture. Tout retard peut entraîner la suspension des démarches après mise en demeure."] },
          { title: "Livraison et export", paragraphs: ["La remise ou livraison intervient selon un rendez-vous confirmé. Les responsabilités, coûts et formalités sont détaillés dans le contrat ou devis applicable. Pour l’étranger, les exigences propres au pays de destination doivent être confirmées avec le client."] },
          { title: "Réception et réclamation", paragraphs: ["À la réception, le client vérifie l’état du véhicule, les documents remis et la conformité avec les éléments convenus. Toute anomalie doit être signalée sans délai avec les justificatifs utiles."] },
          { title: "Droit applicable", paragraphs: ["Les présentes conditions sont soumises au droit français. Avant toute procédure, les parties sont invitées à rechercher une solution amiable."] },
          { title: "Contact", paragraphs: ["AUTO BC, 32 Avenue Lebon, 93370 Montfermeil, France. Téléphone : +33 6 05 64 34 24. E-mail : eric@autobc.com."] },
        ]}
      />
      <SiteFooter />
    </>
  );
}
