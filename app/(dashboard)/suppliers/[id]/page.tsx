import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { PageHeader, primaryLinkClass, secondaryLinkClass } from "@/components/dashboard/page-header";
import { Icon, type IconName } from "@/components/icon";
import { SupplierTransactions } from "@/components/suppliers/supplier-transactions";
import { Card } from "@/components/ui/card";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/format";
import { getSupplier, getSupplierTransactions } from "@/lib/api/staff-inventory";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Chi tiết nhà cung cấp",
};

function Info({ icon, label, children }: { icon: IconName; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
        <Icon name={icon} className="size-4.5" />
      </div>
      <div className="min-w-0">
        <dt className="text-xs text-slate-500">{label}</dt>
        <dd className="mt-0.5 break-words text-sm font-medium text-slate-900">
          {children || <span className="font-normal text-slate-400">Chưa cập nhật</span>}
        </dd>
      </div>
    </div>
  );
}

export default async function SupplierDetailPage({ params }: PageProps<"/suppliers/[id]">) {
  const account = await requireStaff();
  const { id } = await params;
  const supplier = await getSupplier(id);
  if (!supplier) notFound();

  const role = account.tenVaiTro;
  const canManage = ["ADMIN", "NV_TAI_CHINH"].includes(role);
  const transactions = canManage ? await getSupplierTransactions(supplier.maNhaCungCap) : [];
  const total = transactions.reduce((s, t) => s + t.gia, 0);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title={supplier.tenNhaCungCap}
        description={`Mã nhà cung cấp NCC-${supplier.maNhaCungCap}`}
        backHref="/suppliers"
        backLabel="Quay lại danh sách nhà cung cấp"
        actions={
          canManage && (
            <>
              <Link href={`/suppliers/${supplier.maNhaCungCap}/edit`} className={secondaryLinkClass}>
                <Icon name="pencil" className="size-4" />
                Sửa thông tin
              </Link>
              <Link href={`/supplier-transactions/new?maNhaCungCap=${supplier.maNhaCungCap}`} className={primaryLinkClass}>
                <Icon name="plus" className="size-4" />
                Thêm giao dịch
              </Link>
            </>
          )
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Thông tin liên hệ" className="lg:col-span-2">
          <dl className="grid gap-5 p-5 sm:grid-cols-2">
            <Info icon="phone" label="Số điện thoại">
              {supplier.soDienThoai && <span className="tabular-nums">{supplier.soDienThoai}</span>}
            </Info>
            <Info icon="mail" label="Email">
              {supplier.email}
            </Info>
            <div className="sm:col-span-2">
              <Info icon="mapPin" label="Địa chỉ">
                {supplier.diaChi}
              </Info>
            </div>
          </dl>
        </Card>
        <Card title="Tổng quan giao dịch">
          <dl className="space-y-3 p-5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Số giao dịch</dt>
              <dd className="font-medium tabular-nums text-slate-900">{formatNumber(transactions.length)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Giao dịch gần nhất</dt>
              <dd className="font-medium tabular-nums text-slate-900">
                {transactions[0] ? formatDateTime(transactions[0].ngayGiaoDich) : "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-slate-100 pt-3">
              <dt className="font-medium text-slate-700">Tổng giá trị nhập</dt>
              <dd className="text-lg font-bold tabular-nums text-teal-800">{formatCurrency(total)}</dd>
            </div>
          </dl>
        </Card>
      </div>

      <Card
        title="Lịch sử giao dịch nhập hàng"
        description="Hóa đơn mua vắc xin từ nhà cung cấp này"
        action={
          canManage && transactions.length > 0
            ? { label: "Quản lý giao dịch", href: `/supplier-transactions?maNhaCungCap=${supplier.maNhaCungCap}` }
            : undefined
        }
      >
        {canManage ? (
          <SupplierTransactions transactions={transactions} />
        ) : (
          <p className="px-5 py-8 text-center text-sm text-slate-500">
            Chỉ quản trị viên và nhân viên tài chính được xem giao dịch với nhà cung cấp.
          </p>
        )}
      </Card>
    </div>
  );
}
