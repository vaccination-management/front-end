import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { mockCurrentAccount } from "@/lib/mock-data";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell account={mockCurrentAccount}>{children}</DashboardShell>;
}
