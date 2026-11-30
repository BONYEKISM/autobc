"use client";

import { FormEvent, useEffect, useState } from "react";
import { LoaderCircle } from "lucide-react";

type Option = { _id: string; name?: string; brand?: string; model?: string; price?: number; currency?: string };

export function SaleManager({
  initialCustomerId = "",
  initialVehicleId = "",
  initialVehiclePrice = "",
  initialCurrency = "EUR",
  inquiryId = "",
}: {
  initialCustomerId?: string;
  initialVehicleId?: string;
  initialVehiclePrice?: string;
  initialCurrency?: string;
  inquiryId?: string;
}) {
  const [customers, setCustomers] = useState<Option[]>([]);
  const [vehicles, setVehicles] = useState<Option[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saleId, setSaleId] = useState("");
  const [customerId, setCustomerId] = useState(initialCustomerId);
  const [vehicleId, setVehicleId] = useState(initialVehicleId);

  useEffect(() => {
    void Promise.all([
      fetch("/api/admin/customers").then((response) => response.ok ? response.json() : { customers: [] }),
      fetch("/api/admin/vehicles").then((response) => response.ok ? response.json() : { vehicles: [] }),
    ]).then(([customerData, vehicleData]) => {
      setCustomers(customerData.customers ?? []);
      setVehicles(vehicleData.vehicles ?? []);
    });
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const response = await fetch("/api/admin/sales", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, inquiryId: inquiryId || undefined }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) setError(body.error ?? "La vente n'a pas pu être créée.");
    else {
      setSuccess(`Vente ${body.saleNumber} créée.`);
      setSaleId(body.id ?? "");
      event.currentTarget.reset();
    }
    setSaving(false);
  }

  return (
    <form onSubmit={submit} className="mt-8 max-w-3xl rounded-[1.25rem] border border-border bg-surface p-5 sm:p-7">
      <div className="grid gap-5 md:grid-cols-2">
        <label className="text-sm font-medium">Client<select name="customerId" value={customerId} onChange={(event) => setCustomerId(event.target.value)} required className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3"><option value="">Sélectionner un client</option>{customers.map((customer) => <option key={customer._id} value={customer._id}>{customer.name}</option>)}</select></label>
        <label className="text-sm font-medium">Véhicule<select name="vehicleId" value={vehicleId} onChange={(event) => setVehicleId(event.target.value)} required className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3"><option value="">Sélectionner un véhicule</option>{vehicles.map((vehicle) => <option key={vehicle._id} value={vehicle._id}>{vehicle.brand} {vehicle.model}</option>)}</select></label>
        <label className="text-sm font-medium">Prix du véhicule<input name="vehiclePrice" type="number" min="0" step="0.01" defaultValue={initialVehiclePrice} required className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3" /></label>
        <label className="text-sm font-medium">Devise<input name="currency" defaultValue={initialCurrency} maxLength={3} required className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3" /></label>
        <label className="text-sm font-medium">Remise<input name="discountAmount" type="number" min="0" step="0.01" defaultValue="0" className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3" /></label>
        <label className="text-sm font-medium">Taxe<input name="taxAmount" type="number" min="0" step="0.01" defaultValue="0" className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3" /></label>
        <label className="text-sm font-medium">Acompte<input name="depositAmount" type="number" min="0" step="0.01" defaultValue="0" className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3" /></label>
        <label className="text-sm font-medium">Montant payé<input name="paidAmount" type="number" min="0" step="0.01" defaultValue="0" className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3" /></label>
        <label className="text-sm font-medium">Statut<select name="status" defaultValue="draft" className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3"><option value="draft">Brouillon</option><option value="confirmed">Confirmée</option><option value="completed">Terminée</option><option value="cancelled">Annulée</option></select></label>
      </div>
      {error && <p role="alert" className="mt-5 text-sm font-medium text-red-600">{error}</p>}
      {success && <p role="status" className="mt-5 text-sm font-medium text-green-700">{success}</p>}
      {saleId && <a href={`/admin/invoices?saleId=${saleId}`} className="mt-3 inline-block text-sm font-semibold underline">Créer la facture pour cette vente</a>}
      <button disabled={saving} className="mt-6 flex h-11 items-center gap-2 rounded-xl bg-foreground px-5 text-sm font-semibold text-background">
        {saving && <LoaderCircle size={16} className="animate-spin" />} Créer la vente
      </button>
    </form>
  );
}
