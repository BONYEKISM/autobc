import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { VehicleCard } from "@/components/vehicles/vehicle-card";
import { getPublicVehicles, type PublicVehiclesResult } from "@/lib/vehicles/public-vehicles";

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <Suspense fallback={<main className="min-h-screen bg-background" aria-busy="true" />}>
      <InventoryContent searchParams={searchParams} />
    </Suspense>
  );
}

async function InventoryContent({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await connection();
  const params = await searchParams;
  let data: PublicVehiclesResult = {
    vehicles: [],
    pagination: { page: 1, limit: 12, total: 0, pages: 1 },
  };
  let loadError = false;
  try {
    data = await getPublicVehicles({
      search: first(params.search),
      brand: first(params.brand),
      model: first(params.model),
      minPrice: Number(first(params.minPrice)) || undefined,
      maxPrice: Number(first(params.maxPrice)) || undefined,
      year: Number(first(params.year)) || undefined,
      mileageMax: Number(first(params.mileageMax)) || undefined,
      energyType: first(params.energyType),
      transmission: first(params.transmission),
      condition: first(params.condition),
      bodyType: first(params.bodyType),
      availability: first(params.availability),
      sort: first(params.sort),
      page: Number(first(params.page)) || 1,
    });
  } catch (error) {
    console.error("Failed to load vehicle inventory", error);
    loadError = true;
  }

  const pageUrl = (page: number) => {
    const next = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (typeof value === "string" && value) next.set(key, value);
    });
    next.set("page", String(page));
    return `/inventory?${next.toString()}`;
  };

  return (
    <main className="min-h-screen">
      <section className="border-b border-border bg-surface px-5 py-12 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">Collection actuelle</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Catalogue des véhicules</h1>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <form className="grid gap-3 rounded-[1.25rem] border border-border bg-surface p-4 md:grid-cols-3 lg:grid-cols-5" method="get">
          <input name="search" defaultValue={first(params.search)} placeholder="Rechercher une marque ou un modèle" className="h-11 rounded-xl border border-border bg-background px-3 text-sm" />
          <input name="brand" defaultValue={first(params.brand)} placeholder="Marque" className="h-11 rounded-xl border border-border bg-background px-3 text-sm" />
          <input name="model" defaultValue={first(params.model)} placeholder="Modèle" className="h-11 rounded-xl border border-border bg-background px-3 text-sm" />
          <input name="year" type="number" defaultValue={first(params.year)} placeholder="Année" className="h-11 rounded-xl border border-border bg-background px-3 text-sm" />
          <select name="sort" defaultValue={first(params.sort) ?? "newest"} className="h-11 rounded-xl border border-border bg-background px-3 text-sm">
            <option value="newest">Dernières arrivées</option>
            <option value="price_asc">Prix : croissant</option>
            <option value="price_desc">Prix : décroissant</option>
            <option value="year_desc">Année la plus récente</option>
            <option value="mileage_asc">Kilométrage le plus faible</option>
          </select>
          <input name="minPrice" type="number" defaultValue={first(params.minPrice)} placeholder="Prix minimum" className="h-11 rounded-xl border border-border bg-background px-3 text-sm" />
          <input name="maxPrice" type="number" defaultValue={first(params.maxPrice)} placeholder="Prix maximum" className="h-11 rounded-xl border border-border bg-background px-3 text-sm" />
          <input name="mileageMax" type="number" defaultValue={first(params.mileageMax)} placeholder="Kilométrage maximum" className="h-11 rounded-xl border border-border bg-background px-3 text-sm" />
          <select name="energyType" defaultValue={first(params.energyType) ?? ""} className="h-11 rounded-xl border border-border bg-background px-3 text-sm">
            <option value="">Toutes les énergies</option>
            {([
              ["petrol", "Essence"], ["diesel", "Diesel"], ["electric", "Électrique"], ["hybrid", "Hybride"],
              ["plugin_hybrid", "Hybride rechargeable"], ["hydrogen", "Hydrogène"], ["other", "Autre"],
            ] as const).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <div className="flex gap-2">
            <button className="h-11 flex-1 rounded-xl bg-foreground px-4 text-sm font-semibold text-background" type="submit">Appliquer</button>
            <Link href="/inventory" className="flex h-11 items-center justify-center rounded-xl border border-border px-4 text-sm">Effacer</Link>
          </div>
        </form>

        <div className="mb-6 mt-8 flex items-center justify-between">
          <p className="text-sm text-muted">{loadError ? "Inventaire indisponible" : `${data.pagination.total} véhicules`}</p>
        </div>

        {loadError ? (
          <div role="alert" className="rounded-3xl border border-dashed border-border bg-surface px-6 py-20 text-center">
            <p className="font-semibold">Impossible de charger les véhicules. Veuillez réessayer plus tard.</p>
          </div>
        ) : data.vehicles.length ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.vehicles.map((vehicle) => <VehicleCard key={vehicle._id} vehicle={vehicle} />)}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-border bg-surface px-6 py-20 text-center">
            <p className="font-semibold">Aucun véhicule ne correspond à ces critères</p>
            <Link href="/inventory" className="mt-3 inline-block text-sm font-semibold underline">Effacer les filtres</Link>
          </div>
        )}

        {data.pagination.pages > 1 && (
          <nav className="mt-10 flex justify-center gap-2" aria-label="Pagination">
            {Array.from({ length: data.pagination.pages }, (_, index) => index + 1).map((page) => (
              <Link
                key={page}
                href={pageUrl(page)}
                aria-current={page === data.pagination.page ? "page" : undefined}
                className={`flex h-10 w-10 items-center justify-center rounded-full text-sm ${page === data.pagination.page ? "bg-foreground text-background" : "border border-border"}`}
              >
                {page}
              </Link>
            ))}
          </nav>
        )}
      </section>
    </main>
  );
}
