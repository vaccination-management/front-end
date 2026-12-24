import { Suspense, type ReactNode } from "react";
import { SessionLoading } from "@/components/auth/session-loading";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { requireCustomer } from "@/lib/auth/session";

async function CustomerArea({ children }: { children: ReactNode }) {
  const account = await requireCustomer();
  return (
    <div className="flex min-h-screen flex-1 flex-col">
      <SiteHeader account={account} />
      <main className="flex-1">{children}</main>
      <SiteFooter account={account} />
    </div>
  );
}

export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<SessionLoading />}>
      <CustomerArea>{children}</CustomerArea>
    </Suspense>
  );
}
