import Link from "next/link";
import { ArrowLeft } from "lucide-react";

type LegalSection = {
  title: string;
  paragraphs?: string[];
  items?: string[];
};

export function LegalPlaceholder({
  title,
  eyebrow = "Informations Auto BC",
  updatedAt,
  sections,
}: {
  title: string;
  eyebrow?: string;
  updatedAt?: string;
  sections: LegalSection[];
}) {
  return (
    <main className="min-h-[60vh] bg-background px-5 py-16 sm:px-8 sm:py-24">
      <article className="mx-auto max-w-3xl">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-foreground">
          <ArrowLeft size={16} /> Retour à l’accueil
        </Link>
        <p className="mt-12 text-xs font-semibold uppercase tracking-[0.24em] text-muted">{eyebrow}</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
        {updatedAt && <p className="mt-4 text-sm text-muted">Dernière mise à jour : {updatedAt}</p>}
        <div className="mt-10 overflow-hidden rounded-3xl border border-border bg-surface">
          {sections.map((section, index) => (
            <section key={section.title} className={`p-6 sm:p-8 ${index > 0 ? "border-t border-border" : ""}`}>
              <h2 className="text-xl font-semibold tracking-tight">{section.title}</h2>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph} className="mt-4 leading-7 text-muted">{paragraph}</p>
              ))}
              {section.items && (
                <ul className="mt-4 list-disc space-y-2 pl-5 leading-7 text-muted">
                  {section.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              )}
            </section>
          ))}
        </div>
        <p className="mt-6 text-sm leading-7 text-muted">
          Pour toute question, contactez-nous via la{" "}
          <Link href="/contact" className="font-semibold text-foreground underline underline-offset-4">page de contact</Link>.
        </p>
      </article>
    </main>
  );
}
