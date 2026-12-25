import type { ReactNode } from "react";
import { formatCurrency, formatDate, formatDateTime, formatNumber } from "@/lib/format";
import { siteConfig } from "@/lib/site";
import type { KhoVacXinResponse, PhieuNhapXuatKhoResponse } from "@/lib/types";

interface StockReceiptDocumentProps {
  receipt: PhieuNhapXuatKhoResponse;
  /** The receipt's lot; null when the lot was deleted later, then only what the receipt carries is shown. */
  lot: KhoVacXinResponse | null;
  /** id of the printable element, matched by the print button. */
  id: string;
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="mt-0.5 text-slate-900">{children || "—"}</dd>
    </div>
  );
}

export function StockReceiptDocument({ receipt: r, lot, id }: StockReceiptDocumentProps) {
  const isImport = r.loaiPhieu === "NHAP";
  const title = isImport ? "Phiếu nhập kho" : "Phiếu xuất kho";

  return (
    <section id={id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-col gap-4 border-b border-dashed border-slate-300 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-lg font-bold text-teal-800">{siteConfig.name}</p>
          <p className="mt-1 text-sm text-slate-500">{siteConfig.address}</p>
          <p className="text-sm text-slate-500">
            Hotline {siteConfig.hotline} · {siteConfig.email}
          </p>
        </div>
        <div className="sm:text-right">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</p>
          <p className="mt-1 text-lg font-bold tabular-nums text-slate-900">PK-{r.maPhieuKho}</p>
          <p className="text-sm tabular-nums text-slate-500">{formatDateTime(r.ngayThucHien)}</p>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-4 py-5 text-sm sm:grid-cols-3">
        <Field label="Vắc xin">
          <span className="font-semibold">{r.tenVacXin}</span>
          {lot?.loaiVacXin && <span className="block text-slate-600">{lot.loaiVacXin}</span>}
        </Field>
        <Field label="Nước sản xuất">{lot?.nuocSanXuat}</Field>
        <Field label="Người lập phiếu">
          {r.tenNhanVien && (
            <>
              {r.tenNhanVien}
              {r.maNhanVien != null && <span className="text-slate-500"> · NV-{r.maNhanVien}</span>}
            </>
          )}
        </Field>
        <Field label="Số lô">
          <span className="font-semibold tabular-nums">{r.soLo}</span>
        </Field>
        <Field label="Hạn sử dụng">{lot && <span className="tabular-nums">{formatDate(lot.hanSuDung)}</span>}</Field>
        <Field label="Ngày nhận lô">{lot?.ngayNhan && <span className="tabular-nums">{formatDate(lot.ngayNhan)}</span>}</Field>
      </dl>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead>
            <tr className="border-y border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <th className="px-3 py-2.5 font-semibold">Vắc xin</th>
              <th className="px-3 py-2.5 font-semibold">Số lô</th>
              <th className="px-3 py-2.5 text-right font-semibold">{isImport ? "Số lượng nhập" : "Số lượng xuất"}</th>
              {isImport && (
                <>
                  <th className="px-3 py-2.5 text-right font-semibold">Đơn giá nhập</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Thành tiền</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-slate-100">
              <td className="px-3 py-3 font-medium text-slate-900">{r.tenVacXin}</td>
              <td className="px-3 py-3 tabular-nums text-slate-700">{r.soLo}</td>
              <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums text-slate-900">
                {formatNumber(r.soLuong)} liều
              </td>
              {isImport && (
                <>
                  <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums text-slate-700">
                    {formatCurrency(r.donGiaNhap)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-right font-medium tabular-nums text-slate-900">
                    {formatCurrency(r.thanhTien)}
                  </td>
                </>
              )}
            </tr>
          </tbody>
          {isImport && (
            <tfoot>
              <tr>
                <td colSpan={4} className="px-3 pt-4 text-right font-semibold text-slate-700">
                  Tổng giá trị nhập
                </td>
                <td className="whitespace-nowrap px-3 pt-4 text-right text-xl font-bold tabular-nums text-teal-800">
                  {formatCurrency(r.thanhTien)}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      <div className="mt-8 grid gap-6 text-center text-sm sm:grid-cols-3">
        <div>
          <p className="font-medium text-slate-700">Người lập phiếu</p>
          <p className="text-xs text-slate-400">(Ký, ghi rõ họ tên)</p>
          <p className="mt-12 text-slate-900">{r.tenNhanVien ?? ""}</p>
        </div>
        <div>
          <p className="font-medium text-slate-700">{isImport ? "Người giao hàng" : "Người nhận hàng"}</p>
          <p className="text-xs text-slate-400">(Ký, ghi rõ họ tên)</p>
        </div>
        <div>
          <p className="font-medium text-slate-700">Thủ kho</p>
          <p className="text-xs text-slate-400">(Ký, ghi rõ họ tên)</p>
        </div>
      </div>
      <p className="mt-8 border-t border-dashed border-slate-300 pt-4 text-center text-xs text-slate-500">
        Phiếu {isImport ? "nhập" : "xuất"} kho được lưu tự động khi {isImport ? "nhập" : "xuất"} vắc xin và không sửa
        hoặc xóa được.
      </p>
    </section>
  );
}
