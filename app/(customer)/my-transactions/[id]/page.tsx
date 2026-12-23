import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icon";
import { PrintButton } from "@/components/my-transactions/print-button";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/format";
import { findMyTransaction, myTransactionParams } from "@/lib/my-transactions";
import { siteConfig } from "@/lib/site";
import { requireCustomer } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Biên lai",
};

export function generateStaticParams() {
  return myTransactionParams();
}

export default async function MyTransactionPage({ params }: PageProps<"/my-transactions/[id]">) {
  const account = await requireCustomer();
  const { id } = await params;
  const t = findMyTransaction(id);
  if (!t) notFound();
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            href="/my-transactions"
            className="mb-3 inline-flex items-center gap-1.5 rounded-lg py-1 pr-2 text-sm font-medium text-slate-500 transition hover:text-teal-700"
          >
            <Icon name="chevronRight" className="size-4 rotate-180" />
            Quay lại giao dịch của tôi
          </Link>
          <h1 className="text-2xl font-bold text-slate-900">Biên lai {t.maHoaDon}</h1>
        </div>
        <PrintButton />
      </div>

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
            <dd className="mt-0.5 font-semibold text-slate-900">{t.tenNguoiDung}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Liên hệ</dt>
            <dd className="mt-0.5 tabular-nums text-slate-900">{t.soDienThoai ?? "—"}</dd>
            {account.diaChi && <dd className="text-slate-600">{account.diaChi}</dd>}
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
                <td className="px-3 pt-4 text-right text-xl font-bold tabular-nums text-teal-800">{formatCurrency(t.gia)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        <p className="mt-6 text-sm text-slate-600">Thu ngân: {t.tenNhanVien ?? "—"}</p>
        <p className="mt-6 border-t border-dashed border-slate-300 pt-4 text-center text-xs text-slate-500">
          Cảm ơn quý khách đã tin tưởng {siteConfig.name}. Vui lòng giữ biên lai để đối chiếu khi cần.
        </p>
      </section>
    </div>
  );
}
