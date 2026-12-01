import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth, signOut } from "@/lib/auth";
import Link from "next/link";
import { LayoutDashboard, CarFront, Users, ReceiptText, Inbox, BadgeDollarSign, LogOut } from "lucide-react";
import type { UserRole } from "@/lib/auth/config";

type AdminUser = {
  name?: string | null;
  email?: string | null;
  role: UserRole;
};

const roleLabels: Record<UserRole, string> = {
  super_admin: "Super Admin",
  administrator: "Administrateur",
  sales_manager: "Responsable commercial",
  sales_agent: "Agent commercial",
};

async function signOutAction() {
  "use server";
  await signOut({ redirectTo: "/login" });
}

async function AdminGate({ children }: Readonly<{ children: React.ReactNode }>) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return <AdminShell user={session.user}>{children}</AdminShell>;
}

function AdminShell({ children, user }: Readonly<{ children: React.ReactNode; user: AdminUser }>) {
  return (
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
      <div className="min-w-0">
        <AdminSessionBar user={user} />
        {children}
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <Suspense fallback={<main className="min-h-screen bg-background" aria-busy="true" />}>
      <AdminGate>
        {children}
      </AdminGate>
    </Suspense>
  );
}

function AdminSessionBar({ user }: Readonly<{ user: AdminUser }>) {
  const greeting = user.name || user.email || "Administrateur";

  return (
    <header className="flex items-center justify-between gap-4 border-b border-border bg-surface px-6 py-4 sm:px-10">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">Session active · {roleLabels[user.role]}</p>
        <p className="mt-1 truncate text-sm font-semibold">Bienvenue, {greeting}</p>
      </div>
      <form action={signOutAction}>
        <button
          type="submit"
          className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-background"
        >
          <LogOut size={16} />
          <span className="hidden sm:inline">Se déconnecter</span>
          <span className="sm:hidden">Déconnexion</span>
        </button>
      </form>
    </header>
  );
}
