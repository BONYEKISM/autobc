import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import Link from "next/link";
import { LayoutDashboard, CarFront, Users, ReceiptText, Inbox, BadgeDollarSign } from "lucide-react";

async function AdminGate({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return <>{children}</>;
}

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <Suspense fallback={<main className="min-h-screen bg-background" aria-busy="true" />}>
      <AdminGate>
        <div className="min-h-screen bg-background lg:grid lg:grid-cols-[240px_1fr]">
          <aside className="border-b border-border bg-hero px-5 py-5 text-white lg:border-b-0 lg:border-r lg:px-6 lg:py-8">
            <Link href="/admin" className="text-lg font-semibold tracking-[0.14em]">AUTO<span className="text-accent">BC</span></Link>
            <nav className="mt-6 flex gap-2 overflow-x-auto lg:mt-10 lg:flex-col" aria-label="Navigation de l'administration">
              {[
                ["/admin", LayoutDashboard, "Tableau de bord"],
                ["/admin/vehicles", CarFront, "Véhicules"],
                ["/admin/customers", Users, "Clients"],
                ["/admin/inquiries", Inbox, "Demandes"],
                ["/admin/sales", BadgeDollarSign, "Ventes"],
                ["/admin/invoices", ReceiptText, "Factures"],
              ].map(([href, Icon, label]) => (
                <Link key={String(href)} href={String(href)} className="flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-sm text-white/70 transition-colors hover:bg-white/10 hover:text-white">
                  <Icon size={17} /> {String(label)}
                </Link>
              ))}
            </nav>
          </aside>
          <div className="min-w-0">{children}</div>
        </div>
      </AdminGate>
    </Suspense>
  );
}
