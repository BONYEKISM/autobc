import type { Metadata } from "next";
import { LegalPlaceholder } from "@/components/legal/legal-placeholder";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata: Metadata = { title: "Mentions légales" };

export default function LegalNoticePage() {
  return (
    <>
      <LegalPlaceholder
        title="Mentions légales"
        description="Les informations légales complètes de l’éditeur et de l’hébergeur sont en cours de préparation."
      />
      <SiteFooter />
    </>
  );
}
