import Link from "next/link";
import { Icon } from "@/components/icon";
import { formatCurrency, formatDate, formatDateTime, LOT_STATUS, RECEIPT_TYPE } from "@/lib/format";
import type { LoaiPhieu, PhieuNhapXuatKhoResponse, TinhTrangLoKho } from "@/lib/types";

const badgeBase = "inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset";

export function LotStatusBadge({ status }: { status: TinhTrangLoKho }) {
  return <span className={`${badgeBase} ${LOT_STATUS[status].className}`}>{LOT_STATUS[status].label}</span>;
}

export function ReceiptTypeBadge({ type }: { type: LoaiPhieu }) {
  return <span className={`${badgeBase} ${RECEIPT_TYPE[type].className}`}>{RECEIPT_TYPE[type].label}</span>;
}

export function ReceiptSummary({ receipt }: { receipt: PhieuNhapXuatKhoResponse }) {
  const isImport = receipt.loaiPhieu === "NHAP";
  const rows: [string, string][] = [
    ["Mã phiếu", `PK-${receipt.maPhieuKho}`],
    ["Thời gian", formatDateTime(receipt.ngayThucHien)],
    ["Vắc xin", receipt.tenVacXin],
    ["Số lô", receipt.soLo],
    [isImport ? "Số lượng nhập" : "Số lượng xuất", String(receipt.soLuong)],
    ...(isImport
      ? ([
          ["Đơn giá nhập", formatCurrency(receipt.donGiaNhap)],
          ["Thành tiền", formatCurrency(receipt.thanhTien)],
        ] as [string, string][])
      : []),
    ["Tồn kho của lô sau phiếu", String(receipt.soLuongTonHienTai)],
    ["Người thực hiện", receipt.tenNhanVien ?? "—"],
  ];
  return (
    <div className="rounded-xl border border-slate-200">
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
        <p className="flex items-center gap-2 font-semibold text-slate-900">
          <Icon name="receipt" className="size-4.5 text-teal-700" />
          Phiếu {isImport ? "nhập" : "xuất"} kho
        </p>
        <ReceiptTypeBadge type={receipt.loaiPhieu} />
      </div>
      <dl className="divide-y divide-slate-100 text-sm">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 px-4 py-2.5">
            <dt className="text-slate-500">{label}</dt>
            <dd className="text-right font-medium tabular-nums text-slate-900">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="border-t border-slate-100 px-4 py-3 text-right">
        <Link
          href={`/inventory/receipts/${receipt.maPhieuKho}`}
          className="inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:text-teal-800"
        >
          Xem và in phiếu
          <Icon name="chevronRight" className="size-4" />
        </Link>
      </div>
    </div>
  );
}

export function ExpiryText({
  hanSuDung,
  status,
  expiringBefore,
}: {
  hanSuDung: string;
  status: TinhTrangLoKho;
  expiringBefore?: string;
}) {
  const expiringSoon = status === "CON_HANG" && !!expiringBefore && hanSuDung <= expiringBefore;
  const tone = status === "HET_HAN" ? "text-rose-700" : expiringSoon ? "text-amber-700" : "text-slate-700";
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap tabular-nums ${tone}`}>
      {(status === "HET_HAN" || expiringSoon) && <Icon name="alertTriangle" className="size-3.5" />}
      {formatDate(hanSuDung)}
    </span>
  );
}
