import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { connectToDatabase } from "@/lib/db/mongodb";
import { Customer, Inquiry, Invoice, Sale, Vehicle } from "@/models";

const statusLabels: Record<string, string> = {
  new: "Nouvelles",
  contacted: "Contactées",
  qualified: "Qualifiées",
  won: "Gagnées",
  lost: "Perdues",
  closed: "Clôturées",
  spam: "Indésirables",
};

export default async function AdminPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-background p-6 sm:p-10" aria-busy="true">
          <div className="mx-auto max-w-7xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">Administration</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">Tableau de bord</h1>
          </div>
        </main>
      }
    >
      <AdminDashboard />
    </Suspense>
  );
}

async function AdminDashboard() {
  await connection();
  await connectToDatabase();

  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    vehicleCount,
    availableCount,
    soldCount,
    customerCount,
    inquiryCount,
    invoiceCount,
    inquiryStatuses,
    revenue,
    recentInquiries,
    recentSales,
  ] = await Promise.all([
    Vehicle.countDocuments(),
    Vehicle.countDocuments({ availability: "available", published: true }),
    Vehicle.countDocuments({ availability: "sold" }),
    Customer.countDocuments(),
    Inquiry.countDocuments({ status: { $nin: ["closed", "spam", "lost"] } }),
    Invoice.countDocuments({ status: { $in: ["issued", "pending_payment", "partially_paid"] }, dueDate: { $lt: now } }),
    Inquiry.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Sale.aggregate([
      { $match: { status: { $in: ["confirmed", "completed"] }, soldAt: { $gte: monthStart } } },
      { $group: { _id: null, total: { $sum: "$totalAmount" } } },
    ]),
    Inquiry.find({ status: { $nin: ["spam"] } })
      .populate("vehicle", "brand model")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
    Sale.find()
      .populate("customer", "name")
      .populate("vehicle", "brand model")
      .sort({ createdAt: -1 })
      .limit(5)
      .lean(),
  ]);

  const pipeline = ["new", "contacted", "qualified", "won", "lost"].map((status) => ({
    status,
    count: inquiryStatuses.find((item: { _id: string }) => item._id === status)?.count ?? 0,
  }));

  const formatCurrency = (value: number, currency = "EUR") =>
    new Intl.NumberFormat("fr-FR", { style: "currency", currency, maximumFractionDigits: 0 }).format(value);

  const metrics = [
    { label: "Véhicules", value: vehicleCount, href: "/admin/vehicles" },
    { label: "Disponibles", value: availableCount, href: "/admin/vehicles" },
    { label: "Vendues", value: soldCount, href: "/admin/sales" },
    { label: "Demandes actives", value: inquiryCount, href: "/admin/inquiries" },
    { label: "Clients", value: customerCount, href: "/admin/customers" },
    { label: "Factures en retard", value: invoiceCount, href: "/admin/invoices" },
  ];

  return (
    <main className="min-h-screen bg-background p-6 sm:p-10">
      <section className="mx-auto max-w-7xl">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">Administration</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Tableau de bord</h1>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {metrics.map((metric) => (
            <Link key={metric.label} href={metric.href} className="rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-foreground/30">
              <p className="text-sm text-muted">{metric.label}</p>
              <p className="mt-5 text-3xl font-semibold">{metric.value}</p>
            </Link>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <article className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted">Chiffre d&apos;affaires confirmé</p>
                <p className="mt-2 text-3xl font-semibold">{formatCurrency(revenue[0]?.total ?? 0)}</p>
              </div>
              <p className="text-sm text-muted">{now.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}</p>
            </div>
            <div className="mt-8">
              <p className="mb-4 text-sm font-semibold">Pipeline des demandes</p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {pipeline.map((item) => (
                  <Link key={item.status} href="/admin/inquiries" className="rounded-xl border border-border p-4">
                    <p className="text-2xl font-semibold">{item.count}</p>
                    <p className="mt-1 text-xs text-muted">{statusLabels[item.status]}</p>
                  </Link>
                ))}
              </div>
            </div>
          </article>

          <article className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Dernières demandes</h2>
              <Link href="/admin/inquiries" className="text-sm font-medium underline">Voir tout</Link>
            </div>
            <div className="mt-4 grid gap-3">
              {recentInquiries.length ? recentInquiries.map((inquiry) => (
                <div key={String(inquiry._id)} className="border-t border-border pt-3 first:border-t-0 first:pt-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium">{inquiry.name}</p>
                      <p className="mt-1 text-xs text-muted">{inquiry.subject}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-background px-2 py-1 text-xs text-muted">{statusLabels[inquiry.status] ?? inquiry.status}</span>
                  </div>
                </div>
              )) : <p className="text-sm text-muted">Aucune demande récente.</p>}
            </div>
          </article>
        </div>

        <article className="mt-6 rounded-2xl border border-border bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Dernières ventes</h2>
            <Link href="/admin/sales" className="text-sm font-medium underline">Créer une vente</Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            {recentSales.length ? (
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead className="text-xs uppercase tracking-wide text-muted">
                  <tr><th className="pb-3 font-medium">Référence</th><th className="pb-3 font-medium">Client</th><th className="pb-3 font-medium">Véhicule</th><th className="pb-3 font-medium">Statut</th><th className="pb-3 text-right font-medium">Montant</th></tr>
                </thead>
                <tbody>
                  {recentSales.map((sale) => (
                    <tr key={String(sale._id)} className="border-t border-border">
                      <td className="py-4 font-medium">{sale.saleNumber}</td>
                      <td className="py-4">{(sale.customer as { name?: string } | null)?.name ?? "—"}</td>
                      <td className="py-4">{(() => { const vehicle = sale.vehicle as { brand?: string; model?: string } | null; return vehicle ? `${vehicle.brand ?? ""} ${vehicle.model ?? ""}`.trim() : "—"; })()}</td>
                      <td className="py-4 capitalize">{sale.status}</td>
                      <td className="py-4 text-right font-semibold">{formatCurrency(sale.totalAmount, sale.currency)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p className="text-sm text-muted">Aucune vente enregistrée.</p>}
          </div>
        </article>
      </section>
    </main>
  );
}
