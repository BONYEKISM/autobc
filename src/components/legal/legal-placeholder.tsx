import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function LegalPlaceholder({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <main className="min-h-[60vh] bg-background px-5 py-16 sm:px-8 sm:py-24">
      <article className="mx-auto max-w-3xl">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-foreground">
          <ArrowLeft size={16} /> Retour à l’accueil
        </Link>
        <p className="mt-12 text-xs font-semibold uppercase tracking-[0.24em] text-muted">Informations Auto BC</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight">{title}</h1>
        <div className="mt-8 rounded-3xl border border-border bg-surface p-6 sm:p-8">
          <p className="text-sm font-semibold">Page en préparation</p>
          <p className="mt-3 leading-7 text-muted">{description}</p>
          <p className="mt-4 leading-7 text-muted">
            Pour toute question, contactez-nous via notre{" "}
            <Link href="/contact" className="font-semibold text-foreground underline underline-offset-4">
              page de contact
            </Link>
            .
          </p>
        </div>
      </article>
    </main>
  );
}
