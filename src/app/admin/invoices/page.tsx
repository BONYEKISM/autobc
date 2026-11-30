import { InvoiceManager } from "@/components/admin/invoice-manager";
import { Suspense } from "react";

type InvoicesPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function InvoicesPage({ searchParams }: InvoicesPageProps) {
  return (
    <Suspense fallback={<InvoicesPageShell />}>
      <InvoicesPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function InvoicesPageContent({ searchParams }: InvoicesPageProps) {
  const params = await searchParams;
  const saleId = Array.isArray(params.saleId) ? params.saleId[0] : params.saleId;

  return (
    <InvoicesPageShell>
      <InvoiceManager initialSaleId={saleId} />
    </InvoicesPageShell>
  );
}

function InvoicesPageShell({ children }: { children?: React.ReactNode }) {
  return (
    <main className="p-5 sm:p-8">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">Facturation</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Factures</h1>
        {children}
      </div>
    </main>
  );
}
