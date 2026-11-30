"use client";

import { FormEvent, useEffect, useState } from "react";
import { Download, LoaderCircle } from "lucide-react";

type Sale = { _id: string; saleNumber: string; vehicle?: { brand: string; model: string }; customer?: { name: string } };
type Invoice = { _id: string; invoiceNumber: string; status: string; totalAmount: number; paidAmount: number; currency: string; customer?: { name: string } };

export function InvoiceManager({ initialSaleId = "" }: { initialSaleId?: string }) {
  const [sales, setSales] = useState<Sale[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [saleId, setSaleId] = useState(initialSaleId);

  async function load() {
    const [invoiceResponse, saleResponse] = await Promise.all([
      fetch("/api/admin/invoices"),
      fetch("/api/admin/sales"),
    ]);
    if (invoiceResponse.ok) setInvoices((await invoiceResponse.json()).invoices ?? []);
    if (saleResponse.ok) setSales((await saleResponse.json()).sales ?? []);
  }

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/admin/invoices"),
      fetch("/api/admin/sales"),
    ]).then(async ([invoiceResponse, saleResponse]) => {
      if (!active) return;
      if (invoiceResponse.ok) setInvoices((await invoiceResponse.json()).invoices ?? []);
      if (saleResponse.ok) setSales((await saleResponse.json()).sales ?? []);
    });
    return () => { active = false; };
  }, []);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const response = await fetch("/api/admin/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) setMessage(body.error ?? "La facture n'a pas pu être créée.");
    else setMessage(`Facture ${body.invoiceNumber} créée.`);
    await load();
    setSaving(false);
  }

  async function submit(id: string) {
    setMessage("");
    const response = await fetch(`/api/admin/invoices/${id}/submit`, { method: "POST" });
    const body = await response.json().catch(() => ({}));
    setMessage(response.ok ? "La transmission électronique a été acceptée par l'adaptateur fournisseur." : body.error ?? "La transmission électronique a échoué.");
  }

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[380px_1fr]">
      <form onSubmit={create} className="h-fit rounded-[1.25rem] border border-border bg-surface p-5">
        <h2 className="font-semibold">Créer à partir d&apos;une vente</h2>
        <label className="mt-5 block text-sm font-medium">Vente
          <select name="saleId" value={saleId} onChange={(event) => setSaleId(event.target.value)} required className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3">
            <option value="">Sélectionner une vente</option>
            {sales.map((sale) => <option key={sale._id} value={sale._id}>{sale.saleNumber}</option>)}
          </select>
        </label>
        <label className="mt-4 block text-sm font-medium">Date d&apos;échéance<input name="dueDate" type="datetime-local" required className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3" /></label>
        <label className="mt-4 block text-sm font-medium">Remise<input name="discountAmount" type="number" min="0" step="0.01" defaultValue="0" className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3" /></label>
        <label className="mt-4 block text-sm font-medium">Taxe<input name="taxAmount" type="number" min="0" step="0.01" defaultValue="0" className="mt-2 h-11 w-full rounded-xl border border-border bg-background px-3" /></label>
        {message && <p role="status" className="mt-4 text-sm font-medium">{message}</p>}
        <button disabled={saving} className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-foreground text-sm font-semibold text-background">
          {saving && <LoaderCircle size={16} className="animate-spin" />} Créer la facture
        </button>
      </form>

      <div className="overflow-hidden rounded-[1.25rem] border border-border bg-surface">
        {invoices.length ? (
          <div className="overflow-x-auto"><table className="w-full text-left text-sm">
            <thead className="border-b border-border text-xs text-muted"><tr><th className="px-5 py-4">Facture</th><th className="px-5 py-4">Client</th><th className="px-5 py-4">Total</th><th className="px-5 py-4">Statut</th><th className="px-5 py-4" /></tr></thead>
            <tbody>{invoices.map((invoice) => (
              <tr key={invoice._id} className="border-b border-border last:border-0">
                <td className="px-5 py-4 font-semibold">{invoice.invoiceNumber}</td><td className="px-5 py-4">{invoice.customer?.name ?? "—"}</td>
                <td className="px-5 py-4">{new Intl.NumberFormat("fr-FR", { style: "currency", currency: invoice.currency }).format(invoice.totalAmount)}</td>
                <td className="px-5 py-4 capitalize">{({
                  draft: "Brouillon",
                  issued: "Émise",
                  pending_payment: "Paiement en attente",
                  partially_paid: "Partiellement payée",
                  paid: "Payée",
                  cancelled: "Annulée",
                } as Record<string, string>)[invoice.status] ?? invoice.status}</td>
                <td className="px-5 py-4"><div className="flex gap-3"><a href={`/api/admin/invoices/${invoice._id}/pdf`} className="flex items-center gap-1 font-semibold"><Download size={14} /> PDF</a><button type="button" onClick={() => submit(invoice._id)} className="font-semibold">Transmettre</button></div></td>
              </tr>
            ))}</tbody>
          </table></div>
        ) : <p className="p-8 text-sm text-muted">Aucune facture trouvée.</p>}
      </div>
    </div>
  );
}
