import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, primaryLinkClass } from "@/components/dashboard/page-header";
import { Icon } from "@/components/icon";
import { SupplierList } from "@/components/suppliers/supplier-list";
import { getSuppliers, getSupplierTransactions } from "@/lib/api/staff-inventory";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Nhà cung cấp",
};

export default async function SuppliersPage() {
  const account = await requireStaff();
  const canManage = ["ADMIN", "NV_TAI_CHINH"].includes(account.tenVaiTro);
  const [suppliers, transactions] = await Promise.all([
    getSuppliers(),
    canManage ? getSupplierTransactions() : Promise.resolve([]),
  ]);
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
      <SupplierList suppliers={suppliers} transactions={transactions} canManage={canManage} />
    </div>
  );
}
