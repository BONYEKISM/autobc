import { isValidObjectId } from "mongoose";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { connectToDatabase } from "@/lib/db/mongodb";
import { Vehicle } from "@/models";
import { VehicleForm } from "@/components/admin/vehicle-form";

export default function EditVehiclePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<main className="min-h-screen bg-background p-8" aria-busy="true" />}>
      <EditVehicleContent params={params} />
    </Suspense>
  );
}

async function EditVehicleContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  if (!isValidObjectId(id)) notFound();

  let vehicle = null;
  try {
    await connectToDatabase();
    vehicle = await Vehicle.findById(id).lean();
  } catch {
    vehicle = null;
  }
  if (!vehicle) notFound();

  const initial = JSON.parse(JSON.stringify(vehicle)) as Record<string, string | number | boolean | string[]>;

  return (
    <main className="p-5 sm:p-8">
      <div className="mx-auto max-w-5xl">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">Inventaire</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Modifier le véhicule</h1>
        <VehicleForm mode="edit" vehicleId={id} initial={initial} />
      </div>
    </main>
  );
}
