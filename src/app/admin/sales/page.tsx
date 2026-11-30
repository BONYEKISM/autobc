import { SaleManager } from "@/components/admin/sale-manager";

export default function SalesPage() {
  return (
    <main className="p-5 sm:p-8"><div className="mx-auto max-w-7xl"><p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">Commercial</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Créer une vente</h1><SaleManager /></div></main>
  );
}
