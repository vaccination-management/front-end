import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { mockStaffDetail } from "@/lib/mock-data";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell account={mockStaffDetail}>{children}</DashboardShell>;
}
