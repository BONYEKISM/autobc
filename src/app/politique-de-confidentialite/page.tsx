import type { Metadata } from "next";
import { LegalPlaceholder } from "@/components/legal/legal-placeholder";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata: Metadata = { title: "Politique de confidentialité" };

export default function PrivacyPolicyPage() {
  return (
    <>
      <LegalPlaceholder
        title="Politique de confidentialité"
        description="Notre politique détaillant le traitement, la conservation et l’exercice de vos droits sur vos données personnelles est en cours de préparation."
      />
      <SiteFooter />
    </>
  );
}
