import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

export default function InventoryLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <div className="h-20 bg-hero"><SiteHeader /></div>
      {children}
      <SiteFooter />
    </>
  );
}
