import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { getMockSession } from "@/lib/session";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-1 flex-col bg-white">
      <SiteHeader account={getMockSession()} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
