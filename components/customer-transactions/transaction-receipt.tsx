"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { AuthResult, primaryActionClass } from "@/components/auth/auth-result";
import { PageHeader, primaryLinkClass, secondaryLinkClass } from "@/components/dashboard/page-header";
import { Icon } from "@/components/icon";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { GiaoDichKhachHangResponse } from "@/lib/customer-transactions";
import { deleteCustomerTransactionAction } from "@/lib/api/staff-finance-actions";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/format";
import type { NguoiDungResponse } from "@/lib/types";
import { siteConfig } from "@/lib/site";

const dangerButtonClass =
  "inline-flex h-10 items-center gap-2 rounded-lg border border-rose-200 bg-white px-4 text-sm font-medium text-rose-600 shadow-sm transition hover:bg-rose-50";

const printStyles = `@media print {
  body * { visibility: hidden; }
  #bien-lai, #bien-lai * { visibility: visible; }
  #bien-lai { position: absolute; inset: 0 auto auto 0; width: 100%; border: 0; box-shadow: none; }
}`;

interface TransactionReceiptProps {
  transaction: GiaoDichKhachHangResponse;
  customer: NguoiDungResponse | null;
}

export function TransactionReceipt({ transaction: t, customer }: TransactionReceiptProps) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const closeDialog = useCallback(() => setConfirming(false), []);

  async function confirmDelete() {
    setDeleting(true);
    const result = await deleteCustomerTransactionAction(t);
    setDeleting(false);
    if (!result.ok) return;
    setConfirming(false);
    setDeleted(true);
  }

  if (deleted) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <PageHeader
          title="Đã xóa giao dịch"
          backHref="/customer-transactions"
          backLabel="Quay lại danh sách giao dịch"
        />
        <Card title="Xóa giao dịch">
          <div className="p-6">
            <AuthResult
              icon="checkCircle"
              tone="success"
              title="Đã xóa giao dịch"
              actions={
                <Link href="/customer-transactions" className={primaryActionClass}>
                  Về danh sách giao dịch
                </Link>
              }
            >
              <p>
                Hóa đơn <strong className="text-slate-900">{t.maHoaDon}</strong> không còn tính vào doanh thu.
              </p>
            </AuthResult>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <style>{printStyles}</style>
      <PageHeader
        title={`Biên lai ${t.maHoaDon}`}
        description={`Giao dịch GD-${t.maGiaoDich} · ${formatDateTime(t.ngayGiaoDich)}`}
        backHref="/customer-transactions"
        backLabel="Quay lại danh sách giao dịch"
        actions={
          <>
            <button type="button" className={primaryLinkClass} onClick={() => window.print()}>
              <Icon name="receipt" className="size-4" />
              In biên lai
            </button>
            <Link href={`/customer-transactions/${t.maGiaoDich}/edit`} className={secondaryLinkClass}>
              <Icon name="pencil" className="size-4" />
              Sửa
            </Link>
            <button type="button" className={dangerButtonClass} onClick={() => setConfirming(true)}>
              <Icon name="trash" className="size-4" />
              Xóa
            </button>
          </>
        }
      />

      <section id="bien-lai" className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-4 border-b border-dashed border-slate-300 pb-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-lg font-bold text-teal-800">{siteConfig.name}</p>
            <p className="mt-1 text-sm text-slate-500">{siteConfig.address}</p>
            <p className="text-sm text-slate-500">
              Hotline {siteConfig.hotline} · {siteConfig.email}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Biên lai thu tiền</p>
            <p className="mt-1 text-lg font-bold tabular-nums text-slate-900">{t.maHoaDon}</p>
            <p className="text-sm tabular-nums text-slate-500">{formatDateTime(t.ngayGiaoDich)}</p>
          </div>
        </div>

        <dl className="grid gap-4 py-5 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs text-slate-500">Khách hàng</dt>
            <dd className="mt-0.5 font-semibold text-slate-900">
              {t.tenNguoiDung} <span className="font-normal text-slate-500">· KH-{t.maNguoiDung}</span>
            </dd>
            {customer?.nguoiGiamHo && <dd className="text-slate-600">Người giám hộ: {customer.nguoiGiamHo}</dd>}
          </div>
          <div>
            <dt className="text-xs text-slate-500">Liên hệ</dt>
            <dd className="mt-0.5 tabular-nums text-slate-900">{t.soDienThoai ?? "—"}</dd>
            {customer?.diaChi && <dd className="text-slate-600">{customer.diaChi}</dd>}
          </div>
        </dl>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead>
              <tr className="border-y border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-3 py-2.5 font-semibold">Vắc xin</th>
                <th className="px-3 py-2.5 text-right font-semibold">Số lượng</th>
                <th className="px-3 py-2.5 text-right font-semibold">Đơn giá</th>
                <th className="px-3 py-2.5 text-right font-semibold">Thành tiền</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-100">
                <td className="px-3 py-3 font-medium text-slate-900">{t.tenVacXin}</td>
                <td className="px-3 py-3 text-right tabular-nums text-slate-700">
                  {formatNumber(t.soLuong)} {t.donViTinh?.toLowerCase() ?? "liều"}
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-slate-700">{formatCurrency(t.donGia)}</td>
                <td className="px-3 py-3 text-right font-medium tabular-nums text-slate-900">{formatCurrency(t.gia)}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3} className="px-3 pt-4 text-right font-semibold text-slate-700">
                  Tổng cộng
                </td>
                <td className="px-3 pt-4 text-right text-xl font-bold tabular-nums text-teal-800">
                  {formatCurrency(t.gia)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        <div className="mt-8 grid gap-6 text-center text-sm sm:grid-cols-2">
          <div>
            <p className="font-medium text-slate-700">Khách hàng</p>
            <p className="mt-12 text-slate-900">{t.tenNguoiDung}</p>
          </div>
          <div>
            <p className="font-medium text-slate-700">Thu ngân</p>
            <p className="mt-12 text-slate-900">{t.tenNhanVien ?? "—"}</p>
          </div>
        </div>
        <p className="mt-8 border-t border-dashed border-slate-300 pt-4 text-center text-xs text-slate-500">
          Cảm ơn quý khách đã tin tưởng {siteConfig.name}. Vui lòng giữ biên lai để đối chiếu khi cần.
        </p>
      </section>

      <ConfirmDialog
        open={confirming}
        title="Xóa giao dịch?"
        confirmLabel="Xóa giao dịch"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={closeDialog}
      >
        <p>
          Hóa đơn <strong>{t.maHoaDon}</strong> ({formatCurrency(t.gia)}) sẽ bị xóa khỏi sổ thu và không còn tính vào
          doanh thu.
        </p>
      </ConfirmDialog>
    </div>
  );
}
