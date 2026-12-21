import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { mockCustomerDetail } from "@/lib/mock-data";

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-1 flex-col">
      <SiteHeader account={mockCustomerDetail} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
