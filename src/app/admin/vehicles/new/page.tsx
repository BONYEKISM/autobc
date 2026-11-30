import { VehicleForm } from "@/components/admin/vehicle-form";

export default function NewVehiclePage() {
  return (
    <main className="p-5 sm:p-8">
      <div className="mx-auto max-w-5xl">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">Inventaire</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Ajouter un véhicule</h1>
        <VehicleForm mode="create" />
      </div>
    </main>
  );
}
