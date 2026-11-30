import { CustomerManager } from "@/components/admin/customer-manager";

export default function CustomersPage() {
  return (
    <main className="p-5 sm:p-8"><div className="mx-auto max-w-7xl"><p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">Gestion clientèle</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Clients</h1><CustomerManager /></div></main>
  );
}
