import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { InventoryWorkspace } from "@/components/inventory/inventory-workspace";
import { mockLots, mockReceipts, mockVaccines } from "@/lib/mock-data";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Quản lý kho",
};

export default async function InventoryPage() {
  const account = await requireStaff();
  const role = account.tenVaiTro;
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Quản lý kho vắc xin"
        description="Theo dõi tồn kho theo lô, nhập và xuất vắc xin. Tồn kho chỉ thay đổi qua phiếu nhập/xuất."
      />
      <InventoryWorkspace
        lots={mockLots}
        receipts={mockReceipts}
        vaccines={mockVaccines}
        canMoveStock={role === "ADMIN" || role === "NV_KHO"}
        canEditLots={role === "ADMIN" || role === "NV_KHO"}
        canDeleteLots={role === "ADMIN"}
      />
    </div>
  );
}
