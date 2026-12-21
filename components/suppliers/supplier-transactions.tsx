import { Icon } from "@/components/icon";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/format";
import type { GiaoDichNhaCungCapResponse } from "@/lib/suppliers";

export function SupplierTransactions({ transactions }: { transactions: GiaoDichNhaCungCapResponse[] }) {
  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center px-5 py-12 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <Icon name="receipt" className="size-6" />
        </div>
        <p className="mt-3 font-medium text-slate-900">Chưa có giao dịch nhập hàng</p>
      </div>
    );
  }
  const total = transactions.reduce((s, t) => s + t.gia, 0);
  const doses = transactions.reduce((s, t) => s + t.soLuong, 0);
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[820px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
            <th className="px-5 py-3 font-semibold">Mã hóa đơn</th>
            <th className="px-3 py-3 font-semibold">Ngày giao dịch</th>
            <th className="px-3 py-3 font-semibold">Vắc xin</th>
            <th className="px-3 py-3 text-right font-semibold">Số lượng</th>
            <th className="px-3 py-3 text-right font-semibold">Đơn giá</th>
            <th className="px-3 py-3 text-right font-semibold">Tổng giá trị</th>
            <th className="px-5 py-3 font-semibold">Người lập</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {transactions.map((t) => (
            <tr key={t.maGiaoDich} className="transition hover:bg-slate-50/70">
              <td className="whitespace-nowrap px-5 py-3 font-medium tabular-nums text-slate-900">{t.maHoaDon}</td>
              <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-700">{formatDateTime(t.ngayGiaoDich)}</td>
              <td className="px-3 py-3 text-slate-800">{t.tenVacXin}</td>
              <td className="px-3 py-3 text-right tabular-nums text-slate-800">{formatNumber(t.soLuong)}</td>
              <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums text-slate-700">{formatCurrency(t.donGia)}</td>
              <td className="whitespace-nowrap px-3 py-3 text-right font-medium tabular-nums text-slate-900">
                {formatCurrency(t.gia)}
              </td>
              <td className="px-5 py-3 text-slate-700">{t.tenNhanVien ?? "—"}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-slate-200 bg-slate-50/60 font-semibold text-slate-900">
            <td className="px-5 py-3" colSpan={3}>
              Tổng cộng
            </td>
            <td className="px-3 py-3 text-right tabular-nums">{formatNumber(doses)}</td>
            <td />
            <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums text-teal-800">{formatCurrency(total)}</td>
            <td />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
