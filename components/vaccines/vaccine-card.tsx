import Link from "next/link";
import { Icon } from "@/components/icon";
import { formatCurrency } from "@/lib/format";
import type { VacXinResponse } from "@/lib/types";

export function StockBadge({ vaccine }: { vaccine: VacXinResponse }) {
  const available = vaccine.tinhTrang === "CON_HANG";
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
        available ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20" : "bg-slate-100 text-slate-600 ring-slate-500/20"
      }`}
    >
      <Icon name={available ? "checkCircle" : "alertCircle"} className="size-3.5" />
      {available ? "Còn vắc xin" : "Tạm hết"}
    </span>
  );
}

export function VaccineCard({ vaccine }: { vaccine: VacXinResponse }) {
  return (
    <li className="group relative flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-300 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex size-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
          <Icon name="vial" className="size-5" />
        </div>
        <StockBadge vaccine={vaccine} />
      </div>
      <h3 className="mt-4 text-lg font-semibold text-slate-900">
        <Link href={`/vaccines/${vaccine.maVacXin}`} className="after:absolute after:inset-0 group-hover:text-teal-700">
          {vaccine.tenVacXin}
        </Link>
      </h3>
      <p className="mt-1 text-sm text-slate-600">Phòng bệnh: {vaccine.phongTriBenh}</p>
      <dl className="mb-5 mt-4 grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-xs text-slate-500">Độ tuổi</dt>
          <dd className="font-medium text-slate-800">{vaccine.doTuoiTiemChung ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500">Xuất xứ</dt>
          <dd className="font-medium text-slate-800">{vaccine.nuocSanXuat ?? "—"}</dd>
        </div>
      </dl>
      <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
        <p>
          <span className="text-lg font-bold tabular-nums text-teal-800">{formatCurrency(vaccine.giaBan)}</span>
          <span className="text-xs text-slate-500"> / {vaccine.donViTinh?.toLowerCase()}</span>
        </p>
        <span className="inline-flex items-center gap-1 text-sm font-semibold text-teal-700">
          Xem chi tiết
          <Icon name="chevronRight" className="size-4" />
        </span>
      </div>
    </li>
  );
}
