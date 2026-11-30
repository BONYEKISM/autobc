import type { Metadata } from "next";
import { LegalPlaceholder } from "@/components/legal/legal-placeholder";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata: Metadata = { title: "Conditions générales de vente" };

export default function TermsPage() {
  return (
    <>
      <LegalPlaceholder
        title="Conditions générales de vente"
        description="Les conditions applicables aux ventes de véhicules et aux prestations Auto BC sont en cours de préparation."
      />
      <SiteFooter />
    </>
  );
}
