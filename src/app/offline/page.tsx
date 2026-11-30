import Link from "next/link";

export default function OfflinePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-hero px-6 text-white">
      <section className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent">Hors ligne</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight">Cette page est indisponible.</h1>
        <p className="mt-4 text-sm text-white/60">Reconnectez-vous pour accéder au dernier catalogue et aux données du compte.</p>
        <Link href="/" className="mt-8 inline-flex h-12 items-center rounded-full bg-accent px-6 text-sm font-semibold text-accent-foreground">Réessayer</Link>
      </section>
    </main>
  );
}
