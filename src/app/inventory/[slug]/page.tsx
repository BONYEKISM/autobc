import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, Gauge, Fuel, Cog, Calendar } from "lucide-react";
import { getPublicVehicleBySlug, getPublicVehicles } from "@/lib/vehicles/public-vehicles";
import { VehicleInquiryForm } from "@/components/vehicles/vehicle-inquiry-form";
import { VehicleCard } from "@/components/vehicles/vehicle-card";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const vehicle = await getPublicVehicleBySlug(slug);
  if (!vehicle) return { title: "Véhicule introuvable" };
  return {
    title: `${vehicle.brand} ${vehicle.model} ${vehicle.year}`,
    description: vehicle.description?.slice(0, 160),
  };
}

export default function VehicleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <>
      <Suspense fallback={null}>
        <MetadataConnection />
      </Suspense>
      <Suspense fallback={<main className="min-h-screen bg-background" aria-busy="true" />}>
        <VehicleDetailContent params={params} />
      </Suspense>
    </>
  );
}

async function MetadataConnection() {
  await connection();
  return null;
}

async function VehicleDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  await connection();
  const vehicle = await getPublicVehicleBySlug(slug);
  if (!vehicle) notFound();

  const similar = await getPublicVehicles({ brand: vehicle.brand, limit: 3 }).catch(() => ({ vehicles: [], pagination: { page: 1, limit: 3, total: 0, pages: 1 } }));
  const price = new Intl.NumberFormat("fr-FR", { style: "currency", currency: vehicle.currency, maximumFractionDigits: 0 }).format(vehicle.price);

  const specifications = [
    ["Année", vehicle.year],
    ["Kilométrage", `${new Intl.NumberFormat("fr-FR").format(vehicle.mileageKm)} km`],
    ["Énergie", ({
      petrol: "Essence", diesel: "Diesel", electric: "Électrique", hybrid: "Hybride",
      plugin_hybrid: "Hybride rechargeable", hydrogen: "Hydrogène", other: "Autre",
    } as Record<string, string>)[vehicle.energyType] ?? vehicle.energyType],
    ["Boîte", ({
      manual: "Manuelle", automatic: "Automatique", semi_automatic: "Semi-automatique", cvt: "CVT",
    } as Record<string, string>)[vehicle.transmission] ?? vehicle.transmission],
    ["Moteur", vehicle.engineCapacityCc ? `${vehicle.engineCapacityCc} cm³` : "—"],
    ["Puissance", vehicle.horsepower ? `${vehicle.horsepower} ch` : "—"],
    ["Carrosserie", vehicle.bodyType],
    ["Portes", vehicle.doors],
    ["Places", vehicle.seats],
    ["Extérieur", vehicle.exteriorColor],
    ["Intérieur", vehicle.interiorColor],
    ["État", vehicle.condition],
  ];

  return (
    <main className="pb-20">
      <section className="mx-auto max-w-7xl px-5 pt-8 sm:px-8">
        <Link href="/inventory" className="inline-flex items-center gap-2 text-sm font-semibold">
          <ArrowLeft size={16} /> Retour au catalogue
        </Link>
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.55fr)_minmax(320px,.75fr)]">
          <div className="relative aspect-16/10 overflow-hidden rounded-3xl bg-zinc-200">
            {vehicle.images?.[0] ? (
              <Image src={vehicle.images[0].secureUrl} alt={vehicle.images[0].alt || `${vehicle.brand} ${vehicle.model}`} fill priority sizes="(max-width: 1024px) 100vw, 65vw" className="object-cover" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-muted">Aucun visuel disponible</div>
            )}
          </div>
          <aside className="rounded-3xl border border-border bg-surface p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">{vehicle.brand}</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{vehicle.model} {vehicle.version}</h1>
            <p className="mt-2 text-sm text-muted">Ref. {vehicle.referenceNumber}</p>
            <p className="mt-7 text-3xl font-semibold">{price}</p>
            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-border pt-6 text-sm">
              <span className="flex items-center gap-2 text-muted"><Calendar size={15} />{vehicle.year}</span>
              <span className="flex items-center gap-2 text-muted"><Gauge size={15} />{new Intl.NumberFormat("fr-FR").format(vehicle.mileageKm)} km</span>
              <span className="flex items-center gap-2 capitalize text-muted"><Fuel size={15} />{({
                petrol: "Essence", diesel: "Diesel", electric: "Électrique", hybrid: "Hybride",
                plugin_hybrid: "Hybride rechargeable", hydrogen: "Hydrogène", other: "Autre",
              } as Record<string, string>)[vehicle.energyType] ?? vehicle.energyType}</span>
              <span className="flex items-center gap-2 capitalize text-muted"><Cog size={15} />{({
                manual: "Manuelle", automatic: "Automatique", semi_automatic: "Semi-automatique", cvt: "CVT",
              } as Record<string, string>)[vehicle.transmission] ?? vehicle.transmission}</span>
            </div>
            <VehicleInquiryForm vehicleId={vehicle._id} vehicleName={`${vehicle.brand} ${vehicle.model}`} />
          </aside>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-5 pt-16 sm:px-8 lg:grid-cols-[1.4fr_.6fr]">
        <article>
          <h2 className="text-2xl font-semibold">Présentation</h2>
          <p className="mt-5 whitespace-pre-line text-base leading-8 text-muted">{vehicle.description}</p>
          {(vehicle.features?.length ?? 0) > 0 && (
            <>
              <h2 className="mt-12 text-2xl font-semibold">Équipements</h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {(vehicle.features ?? []).map((feature: string) => (
                  <li key={feature} className="rounded-xl border border-border bg-surface px-4 py-3 text-sm">{feature}</li>
                ))}
              </ul>
            </>
          )}
        </article>
        <aside>
          <h2 className="text-2xl font-semibold">Caractéristiques</h2>
          <dl className="mt-5 overflow-hidden rounded-[1.25rem] border border-border bg-surface">
            {specifications.map(([label, value]) => (
              <div key={String(label)} className="flex justify-between gap-4 border-b border-border px-5 py-3 text-sm last:border-0">
                <dt className="capitalize text-muted">{label}</dt>
                <dd className="text-right font-medium capitalize">{value ?? "—"}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </section>

      {similar.vehicles.filter((item) => item._id !== vehicle._id).length > 0 && (
        <section className="mx-auto max-w-7xl px-5 pt-20 sm:px-8">
          <h2 className="text-3xl font-semibold">Véhicules similaires</h2>
          <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {similar.vehicles.filter((item) => item._id !== vehicle._id).slice(0, 3).map((item) => (
              <VehicleCard key={item._id} vehicle={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
