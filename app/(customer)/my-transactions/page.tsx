import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/format";
import { getMyTransactions } from "@/lib/api/customer";

export const metadata: Metadata = {
  title: "Giao dịch của tôi",
};

export default async function MyTransactionsPage() {
  const transactions = await getMyTransactions();
  const total = transactions.reduce((sum, t) => sum + t.gia, 0);
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link href="/" className="hover:text-teal-700">
          Trang chủ
        </Link>
        <Icon name="chevronRight" className="size-4" />
        <Link href="/profile" className="hover:text-teal-700">
          Hồ sơ cá nhân
        </Link>
        <Icon name="chevronRight" className="size-4" />
        <span className="font-medium text-slate-900">Giao dịch của tôi</span>
      </nav>
      <div className="mt-3 mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Giao dịch của tôi</h1>
          <p className="mt-1 text-sm text-slate-500">Các khoản thanh toán vắc xin tại quầy thu ngân và biên lai đi kèm.</p>
        </div>
        {transactions.length > 0 && (
          <p className="text-sm text-slate-600">
            {transactions.length} giao dịch · tổng{" "}
            <strong className="tabular-nums text-teal-800">{formatCurrency(total)}</strong>
          </p>
        )}
      </div>

      {transactions.length === 0 ? (
        <section className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-5 py-14 text-center shadow-sm">
          <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <Icon name="receipt" className="size-6" />
          </div>
          <p className="mt-3 font-medium text-slate-900">Bạn chưa có giao dịch nào</p>
        </section>
      ) : (
        <ul className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {transactions.map((t) => (
            <li key={t.maGiaoDich} className="border-b border-slate-100 last:border-b-0">
              <Link
                href={`/my-transactions/${t.maGiaoDich}`}
                className="flex flex-col gap-2 px-5 py-4 transition hover:bg-slate-50/70 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                    <Icon name="receipt" className="size-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">
                      {t.tenVacXin} × {formatNumber(t.soLuong)}
                    </p>
                    <p className="text-xs tabular-nums text-slate-500">
                      {t.maHoaDon} · {formatDateTime(t.ngayGiaoDich)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="font-semibold tabular-nums text-slate-900">{formatCurrency(t.gia)}</span>
                  <Icon name="chevronRight" className="size-4 text-slate-400" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
