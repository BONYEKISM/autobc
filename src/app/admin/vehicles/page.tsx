import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Plus, Search } from "lucide-react";
import { connectToDatabase } from "@/lib/db/mongodb";
import { Vehicle } from "@/models";
import mongoose from "mongoose";

export default function AdminVehiclesPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-background p-8" aria-busy="true" />}>
      <AdminVehiclesContent />
    </Suspense>
  );
}

async function AdminVehiclesContent() {

  await connection();
  let vehicles: Array<{
    _id: unknown;
    brand: string;
    model: string;
    year: number;
    mileageKm: number;
    referenceNumber: string;
    price: number;
    currency: string;
    availability: string;
  }> = [];
  let loadError = false;
  try {
    await connectToDatabase();
    console.log("DATABASE DIAGNOSTIC:", {
  host: mongoose.connection.host,
  database: mongoose.connection.name,
  collection: Vehicle.collection.name,
  vehicleCount: await Vehicle.countDocuments({}),
});
    vehicles = await Vehicle.find().sort({ createdAt: -1 }).limit(50).lean();
  } catch (error) {
    console.error("Failed to load admin vehicle inventory", error);
    loadError = true;
  }

  return (
    <main className="p-5 sm:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">Inventaire</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">Véhicules</h1>
          </div>
          <Link href="/admin/vehicles/new" className="flex h-11 items-center gap-2 rounded-xl bg-foreground px-4 text-sm font-semibold text-background">
            <Plus size={17} /> <span className="hidden sm:inline">Ajouter un véhicule</span>
          </Link>
        </div>

        <div className="mt-8 overflow-hidden rounded-[1.25rem] border border-border bg-surface">
          {loadError ? (
            <div role="alert" className="px-6 py-20 text-center">
              <p className="font-semibold">Impossible de charger l&apos;inventaire des véhicules.</p>
              <p className="mt-2 text-sm text-muted">Vérifiez la connexion à la base de données et consultez les logs serveur.</p>
            </div>
          ) : vehicles.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border text-xs uppercase tracking-wider text-muted">
                  <tr><th className="px-5 py-4">Véhicule</th><th className="px-5 py-4">Référence</th><th className="px-5 py-4">Prix</th><th className="px-5 py-4">Statut</th><th className="px-5 py-4" /></tr>
                </thead>
                <tbody>
                  {vehicles.map((vehicle) => (
                    <tr key={String(vehicle._id)} className="border-b border-border last:border-0">
                      <td className="px-5 py-4"><p className="font-semibold">{vehicle.brand} {vehicle.model}</p><p className="mt-1 text-xs text-muted">{vehicle.year} · {new Intl.NumberFormat("fr-FR").format(vehicle.mileageKm)} km</p></td>
                      <td className="px-5 py-4 text-muted">{vehicle.referenceNumber}</td>
                      <td className="px-5 py-4 font-medium">{new Intl.NumberFormat("fr-FR", { style: "currency", currency: vehicle.currency, maximumFractionDigits: 0 }).format(vehicle.price)}</td>
                      <td className="px-5 py-4"><span className="rounded-full bg-background px-3 py-1.5 text-xs font-medium capitalize">{{
                        available: "Disponible",
                        reserved: "Réservé",
                        sold: "Vendu",
                        unavailable: "Indisponible",
                      }[vehicle.availability] ?? vehicle.availability}</span></td>
                      <td className="px-5 py-4"><Link href={`/admin/vehicles/${vehicle._id}`} className="font-semibold">Modifier</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-6 py-20 text-center">
              <Search className="mx-auto text-muted" size={28} />
              <p className="mt-4 font-semibold">Aucun véhicule pour le moment</p>
              <p className="mt-2 text-sm text-muted">Ajoutez le premier véhicule à l&apos;inventaire.</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
