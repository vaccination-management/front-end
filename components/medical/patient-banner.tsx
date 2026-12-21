"use client";

import { formatAge, GENDER_LABELS, getInitials } from "@/lib/format";
import type { HoSoBenhAnResponse } from "@/lib/types";
import { useTodayIso } from "@/lib/use-today";

export function PatientBanner({ record }: { record: HoSoBenhAnResponse }) {
  const today = useTodayIso();
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-teal-100 bg-teal-50/60 px-5 py-4">
      <span className="flex size-11 items-center justify-center rounded-xl bg-teal-700 text-sm font-semibold text-white">
        {getInitials(record.tenNguoiDung)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-slate-900">{record.tenNguoiDung}</p>
        <p className="text-sm text-slate-600">
          ID bệnh nhân <strong className="tabular-nums">{record.maNguoiDung}</strong> · Hồ sơ{" "}
          <strong className="tabular-nums">HS-{record.maHoSo}</strong>
          {record.gioiTinh && ` · ${GENDER_LABELS[record.gioiTinh]}`}
          {record.ngaySinh && ` · ${formatAge(record.ngaySinh, today)}`}
        </p>
      </div>
      {record.nguoiGiamHo && (
        <p className="text-sm text-slate-600">
          Giám hộ: <strong className="text-slate-900">{record.nguoiGiamHo}</strong>
        </p>
      )}
    </div>
  );
}
