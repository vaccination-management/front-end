import { Suspense, type ReactNode } from "react";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { getCurrentAccount } from "@/lib/auth/session";

async function HeaderWithAccount() {
  return <SiteHeader account={await getCurrentAccount()} />;
}

async function FooterWithAccount() {
  return <SiteFooter account={await getCurrentAccount()} />;
}

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-1 flex-col bg-white">
      <Suspense fallback={<SiteHeader account={null} />}>
        <HeaderWithAccount />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Suspense fallback={<SiteFooter />}>
        <FooterWithAccount />
      </Suspense>
    </div>
  );
}
