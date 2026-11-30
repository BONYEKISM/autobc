"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { LoaderCircle, Trash2 } from "lucide-react";
import { VehicleGallery, type VehicleImage } from "./vehicle-gallery";

type VehicleValue = Record<string, string | number | boolean | string[] | VehicleImage[]>;

export function VehicleForm({
  mode,
  vehicleId,
  initial,
}: {
  mode: "create" | "edit";
  vehicleId?: string;
  initial?: Partial<VehicleValue>;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [images, setImages] = useState<VehicleImage[]>(
    Array.isArray(initial?.images) ? initial.images as VehicleImage[] : [],
  );

  const value = (name: string) => initial?.[name] ?? "";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload: Record<string, unknown> = Object.fromEntries(data.entries());
    payload.featured = data.get("featured") === "on";
    payload.published = data.get("published") === "on";
    payload.features = String(data.get("features") ?? "").split("\n").map((item) => item.trim()).filter(Boolean);
    payload.images = images;

    const response = await fetch(mode === "create" ? "/api/admin/vehicles" : `/api/admin/vehicles/${vehicleId}`, {
      method: mode === "create" ? "POST" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await response.json().catch(() => ({}));

    if (!response.ok) {
      setStatus("error");
      setMessage(body.error ?? "Le véhicule n'a pas pu être enregistré.");
      return;
    }

    setStatus("success");
    setMessage(mode === "create" ? "Véhicule créé." : "Véhicule mis à jour.");
    router.refresh();
  }

  async function removeVehicle() {
    if (!vehicleId || !window.confirm("Supprimer définitivement ce véhicule ?")) return;
    setStatus("loading");
    const response = await fetch(`/api/admin/vehicles/${vehicleId}`, { method: "DELETE" });
    if (!response.ok) {
      setStatus("error");
      setMessage("Le véhicule n'a pas pu être supprimé.");
      return;
    }
    router.push("/admin/vehicles");
  }


  return (
    <form onSubmit={submit} className="mt-8 rounded-[1.25rem] border border-border bg-surface p-5 sm:p-7">
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Numéro de référence" name="referenceNumber" required defaultValue={String(value("referenceNumber"))} />
        <Field label="Marque" name="brand" required defaultValue={String(value("brand"))} />
        <Field label="Modèle" name="model" required defaultValue={String(value("model"))} />
        <Field label="Version / finition" name="version" defaultValue={String(value("version"))} />
        <Field label="Prix" name="price" required type="number" defaultValue={String(value("price"))} />
        <Field label="Devise" name="currency" required defaultValue={String(value("currency") || "EUR")} />
        <Field label="Année" name="year" required type="number" defaultValue={String(value("year"))} />
        <Field label="Kilométrage (km)" name="mileageKm" required type="number" defaultValue={String(value("mileageKm"))} />
        <SelectField label="Énergie" name="energyType" required defaultValue={String(value("energyType"))} options={[
          ["petrol","Essence"],["diesel","Diesel"],["electric","Électrique"],["hybrid","Hybride"],["plugin_hybrid","Hybride rechargeable"],["hydrogen","Hydrogène"],["other","Autre"],
        ]} />
        <SelectField label="Transmission" name="transmission" required defaultValue={String(value("transmission"))} options={[
          ["manual","Manuelle"],["automatic","Automatique"],["semi_automatic","Semi-automatique"],["cvt","CVT"],
        ]} />
        <Field label="Cylindrée (cm³)" name="engineCapacityCc" type="number" defaultValue={String(value("engineCapacityCc"))} />
        <Field label="Puissance" name="horsepower" type="number" defaultValue={String(value("horsepower"))} />
        <Field label="Boîte de vitesses" name="gearbox" defaultValue={String(value("gearbox"))} />
        <SelectField label="Carrosserie" name="bodyType" required defaultValue={String(value("bodyType"))} options={[
          ["sedan","Berline"],["suv","SUV"],["coupe","Coupé"],["convertible","Cabriolet"],["wagon","Break"],["hatchback","Citadine"],["pickup","Pick-up"],["van","Utilitaire"],["bus","Bus"],["other","Autre"],
        ]} />
        <Field label="Couleur extérieure" name="exteriorColor" defaultValue={String(value("exteriorColor"))} />
        <Field label="Couleur intérieure" name="interiorColor" defaultValue={String(value("interiorColor"))} />
        <Field label="Nombre de portes" name="doors" type="number" defaultValue={String(value("doors"))} />
        <Field label="Nombre de places" name="seats" type="number" defaultValue={String(value("seats"))} />
        <SelectField label="État" name="condition" required defaultValue={String(value("condition"))} options={[
          ["new","Neuf"],["used","Occasion"],["certified","Certifié"],["damaged","Accidenté"],
        ]} />
        <SelectField label="Disponibilité" name="availability" required defaultValue={String(value("availability") || "available")} options={[
          ["available","Disponible"],["reserved","Réservé"],["sold","Vendu"],["unavailable","Indisponible"],
        ]} />
      </div>

      <VehicleGallery
        initialImages={images}
        onChange={setImages}
      />
      <label className="mt-5 block text-sm font-medium">
        Description
        <textarea name="description" required minLength={10} rows={7} defaultValue={String(value("description"))} className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm" />
      </label>
      <label className="mt-5 block text-sm font-medium">
        Équipements, un élément par ligne
        <textarea name="features" rows={5} defaultValue={Array.isArray(initial?.features) ? initial.features.join("\n") : ""} className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-sm" />
      </label>

      <div className="mt-6 flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="featured" defaultChecked={Boolean(initial?.featured)} /> Véhicule à la une</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={Boolean(initial?.published)} /> Publié</label>
      </div>

      {message && <p role="status" className={`mt-5 text-sm font-medium ${status === "error" ? "text-red-600" : "text-green-700"}`}>{message}</p>}

      <div className="mt-7 flex items-center justify-between gap-4">
        {mode === "edit" ? (
          <button type="button" onClick={removeVehicle} className="flex h-11 items-center gap-2 rounded-xl border border-red-200 px-4 text-sm font-semibold text-red-600">
            <Trash2 size={16} /> Supprimer
          </button>
        ) : <span />}
        <button type="submit" disabled={status === "loading"} className="flex h-11 items-center gap-2 rounded-xl bg-foreground px-5 text-sm font-semibold text-background disabled:opacity-60">
          {status === "loading" && <LoaderCircle size={16} className="animate-spin" />}
          {mode === "create" ? "Créer le véhicule" : "Enregistrer"}
        </button>
      </div>
    </form>
  );
}

function Field({ label, name, defaultValue, type = "text", required = false }: { label: string; name: string; defaultValue?: string; type?: string; required?: boolean }) {
  return (
    <label className="text-sm font-medium">
      {label}
      <input name={name} type={type} required={required} defaultValue={defaultValue} className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none" />
    </label>
  );
}

function SelectField({ label, name, defaultValue, options, required = false }: { label: string; name: string; defaultValue?: string; options: Array<[string, string]>; required?: boolean }) {
  return (
    <label className="text-sm font-medium">
      {label}
      <select name={name} required={required} defaultValue={defaultValue} className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm outline-none">
        <option value="">Sélectionner...</option>
        {options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
    </label>
  );
}
