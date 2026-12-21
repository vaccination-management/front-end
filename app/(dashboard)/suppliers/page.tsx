import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, primaryLinkClass } from "@/components/dashboard/page-header";
import { Icon } from "@/components/icon";
import { SupplierList } from "@/components/suppliers/supplier-list";
import { mockStaffDetail } from "@/lib/mock-data";
import { mockSupplierTransactions, mockSuppliers } from "@/lib/suppliers";

export const metadata: Metadata = {
  title: "Nhà cung cấp",
};

export default function SuppliersPage() {
  const canManage = ["ADMIN", "NV_TAI_CHINH"].includes(mockStaffDetail.tenVaiTro);
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Nhà cung cấp"
        description="Đơn vị cung cấp vắc xin và lịch sử giao dịch nhập hàng với từng nhà cung cấp."
        actions={
          canManage && (
            <Link href="/suppliers/new" className={primaryLinkClass}>
              <Icon name="plus" className="size-4" />
              Thêm nhà cung cấp
            </Link>
          )
        }
      />
      <SupplierList suppliers={mockSuppliers} transactions={mockSupplierTransactions} canManage={canManage} />
    </div>
  );
}
