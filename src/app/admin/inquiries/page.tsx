import { InquiryManager } from "@/components/admin/inquiry-manager";

export default function InquiriesPage() {
  return (
    <main className="p-5 sm:p-8"><div className="mx-auto max-w-7xl"><p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">Boîte de réception</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Demandes</h1><InquiryManager /></div></main>
  );
}
