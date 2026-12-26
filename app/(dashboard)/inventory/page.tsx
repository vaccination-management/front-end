import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { InventoryWorkspace } from "@/components/inventory/inventory-workspace";
import { getLots, getReceipts, getVaccines } from "@/lib/api/staff-inventory";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Quản lý kho",
};

export default async function InventoryPage({ searchParams }: PageProps<"/inventory">) {
  const account = await requireStaff();
  const role = account.tenVaiTro;
  const { tab, maVacXin } = await searchParams;
  const importVaccineId = typeof maVacXin === "string" && /^\d+$/.test(maVacXin) ? Number(maVacXin) : null;
  const [lots, receipts, vaccines] = await Promise.all([getLots(), getReceipts(), getVaccines()]);
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Quản lý kho vắc xin"
        description="Theo dõi tồn kho theo lô, nhập và xuất vắc xin. Tồn kho chỉ thay đổi qua phiếu nhập/xuất."
      />
      <InventoryWorkspace
        lots={lots}
        receipts={receipts}
        vaccines={vaccines}
        canMoveStock={role === "ADMIN" || role === "NV_KHO"}
        canEditLots={role === "ADMIN" || role === "NV_KHO"}
        canDeleteLots={role === "ADMIN"}
        initialTab={tab === "history" || tab === "import" ? tab : "overview"}
        importVaccineId={importVaccineId}
      />
    </div>
  );
}
