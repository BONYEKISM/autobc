export default function AdminPage() {
  return (
    <main className="min-h-screen bg-background p-6 sm:p-10">
      <section className="mx-auto max-w-7xl">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">Administration</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Tableau de bord</h1>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {["Véhicules", "Disponibles", "Vendues", "Demandes"].map((label) => (
            <article key={label} className="rounded-2xl border border-border bg-surface p-5">
              <p className="text-sm text-muted">{label}</p>
              <p className="mt-5 text-3xl font-semibold">—</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
