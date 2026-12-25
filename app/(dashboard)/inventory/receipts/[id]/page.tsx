import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { LotStatusBadge, ReceiptTypeBadge } from "@/components/inventory/stock-badges";
import { StockReceiptDocument } from "@/components/inventory/stock-receipt-document";
import { PrintButton } from "@/components/ui/print-button";
import { getLot, getReceipt } from "@/lib/api/staff-inventory";
import { formatDateTime, formatNumber } from "@/lib/format";

export const metadata: Metadata = {
  title: "Phiếu kho",
};

export default async function StockReceiptPage({ params }: PageProps<"/inventory/receipts/[id]">) {
  const { id } = await params;
  const receipt = await getReceipt(id);
  if (!receipt) notFound();
  const lot = await getLot(receipt.maLoKho);
  const isImport = receipt.loaiPhieu === "NHAP";

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title={`Phiếu ${isImport ? "nhập" : "xuất"} kho PK-${receipt.maPhieuKho}`}
        description={`${receipt.tenVacXin} · lô ${receipt.soLo} · ${formatDateTime(receipt.ngayThucHien)}`}
        backHref="/inventory?tab=history"
        backLabel="Quay lại lịch sử phiếu"
        actions={<PrintButton targetId="phieu-kho" label="In phiếu" />}
      />

      <StockReceiptDocument receipt={receipt} lot={lot} id="phieu-kho" />

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm text-slate-600">
        <ReceiptTypeBadge type={receipt.loaiPhieu} />
        <span>
          Tồn hiện tại của lô:{" "}
          <strong className="tabular-nums text-slate-900">{formatNumber(lot?.soLuongTon ?? receipt.soLuongTonHienTai)} liều</strong>
        </span>
        {lot ? <LotStatusBadge status={lot.tinhTrang} /> : <span className="text-slate-500">Lô đã bị xóa khỏi kho</span>}
      </div>
    </div>
  );
}
