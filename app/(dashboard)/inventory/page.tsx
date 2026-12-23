import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { InventoryWorkspace } from "@/components/inventory/inventory-workspace";
import { mockLots, mockReceipts, mockStaffDetail, mockVaccines } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Quản lý kho",
};

export default function InventoryPage() {
  const role = mockStaffDetail.tenVaiTro;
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
