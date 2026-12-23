import { Suspense, type ReactNode } from "react";
import { SessionLoading } from "@/components/auth/session-loading";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireStaff } from "@/lib/auth/session";

async function StaffArea({ children }: { children: ReactNode }) {
  const account = await requireStaff();
  return <DashboardShell account={account}>{children}</DashboardShell>;
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<SessionLoading />}>
      <StaffArea>{children}</StaffArea>
    </Suspense>
  );
}
