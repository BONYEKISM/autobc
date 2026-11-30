import { SaleManager } from "@/components/admin/sale-manager";
import { Suspense } from "react";

type SalesPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default function SalesPage({ searchParams }: SalesPageProps) {
  return (
    <Suspense fallback={<SalesPageShell />}>
      <SalesPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SalesPageContent({ searchParams }: SalesPageProps) {
  const params = await searchParams;
  const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] : value;

  return (
    <SalesPageShell>
      <SaleManager
        initialCustomerId={first(params.customerId)}
        initialVehicleId={first(params.vehicleId)}
        initialVehiclePrice={first(params.vehiclePrice)}
        initialCurrency={first(params.currency)}
        inquiryId={first(params.inquiryId)}
      />
    </SalesPageShell>
  );
}

function SalesPageShell({ children }: { children?: React.ReactNode }) {
  return (
    <main className="p-5 sm:p-8">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">Commercial</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Créer une vente</h1>
        {children}
      </div>
    </main>
  );
}
