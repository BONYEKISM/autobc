"use client";

import { FormEvent, useEffect, useState } from "react";
import { LoaderCircle, Plus } from "lucide-react";

type Customer = { _id: string; name: string; phone: string; email?: string; status: string };

export function CustomerManager() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    const response = await fetch("/api/admin/customers");
    if (response.ok) setCustomers((await response.json()).customers ?? []);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/customers")
      .then((response) => response.ok ? response.json() : { customers: [] })
      .then((data) => {
        if (active) setCustomers(data.customers ?? []);
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const response = await fetch("/api/admin/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      setError("Le client n'a pas pu être créé.");
    } else {
      event.currentTarget.reset();
      await load();
    }
    setSaving(false);
  }

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[360px_1fr]">
      <form onSubmit={submit} className="h-fit rounded-[1.25rem] border border-border bg-surface p-5">
        <h2 className="flex items-center gap-2 font-semibold"><Plus size={17} /> Nouveau client</h2>
        <label className="mt-5 block text-sm font-medium">Nom<input name="name" required minLength={2} className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3" /></label>
        <label className="mt-4 block text-sm font-medium">Téléphone<input name="phone" required minLength={5} className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3" /></label>
        <label className="mt-4 block text-sm font-medium">E-mail<input name="email" type="email" className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3" /></label>
        <select name="status" className="mt-4 h-11 w-full rounded-xl border border-border bg-background px-3 text-sm" defaultValue="lead">
          <option value="lead">Prospect</option><option value="active">Actif</option><option value="inactive">Inactif</option>
        </select>
        {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
        <button disabled={saving} className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-foreground text-sm font-semibold text-background">
          {saving && <LoaderCircle size={16} className="animate-spin" />} Ajouter le client
        </button>
      </form>
      <div className="overflow-hidden rounded-[1.25rem] border border-border bg-surface">
        {loading ? (
          <p className="p-8 text-sm text-muted">Chargement des clients...</p>
        ) : customers.length ? (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs text-muted"><tr><th className="px-5 py-4">Client</th><th className="px-5 py-4">Contact</th><th className="px-5 py-4">Statut</th></tr></thead>
            <tbody>{customers.map((customer) => (
              <tr key={customer._id} className="border-b border-border last:border-0"><td className="px-5 py-4 font-semibold">{customer.name}</td><td className="px-5 py-4 text-muted">{customer.email || customer.phone}</td><td className="px-5 py-4 capitalize">{customer.status}</td></tr>
            ))}</tbody>
          </table>
        ) : (
          <p className="p-8 text-sm text-muted">Aucun client trouvé.</p>
        )}
      </div>
    </div>
  );
}
