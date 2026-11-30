import { InvoiceManager } from "@/components/admin/invoice-manager";

export default function InvoicesPage() {
  return (
    <main className="p-5 sm:p-8"><div className="mx-auto max-w-7xl"><p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">Facturation</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Factures</h1><InvoiceManager /></div></main>
  );
}
