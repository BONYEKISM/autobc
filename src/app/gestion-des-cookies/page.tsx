import type { Metadata } from "next";
import { LegalPlaceholder } from "@/components/legal/legal-placeholder";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata: Metadata = { title: "Gestion des cookies" };

export default function CookieManagementPage() {
  return (
    <>
      <LegalPlaceholder
        title="Gestion des cookies"
        description="Le site n’intègre pas encore d’outil de gestion du consentement aux cookies. Cette page sera mise à jour lors de sa mise en place."
      />
      <SiteFooter />
    </>
  );
}
