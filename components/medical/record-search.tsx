"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { ResetFiltersButton, TextField } from "@/components/ui/form-field";
import { formatAge, formatDate, GENDER_LABELS } from "@/lib/format";
import type { HoSoBenhAnResponse } from "@/lib/types";
import { useTodayIso } from "@/lib/use-today";

function matches(record: HoSoBenhAnResponse, patientId: string, keyword: string) {
  if (patientId && String(record.maNguoiDung) !== patientId) return false;
  const k = keyword.trim().toLowerCase();
  if (k && ![record.tenNguoiDung, record.soDienThoai, record.nguoiGiamHo].some((v) => v?.toLowerCase().includes(k)))
    return false;
  return true;
}

const actionClass =
  "inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 px-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50";

export function RecordSearch({ records }: { records: HoSoBenhAnResponse[] }) {
  const [patientId, setPatientId] = useState("");
  const [keyword, setKeyword] = useState("");
  const today = useTodayIso();
  const visible = useMemo(() => records.filter((r) => matches(r, patientId, keyword)), [records, patientId, keyword]);

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start gap-x-6 gap-y-4">
          <div className="w-full sm:w-52">
            <TextField
              id="ho-so-ma"
              label="ID bệnh nhân"
              digitsOnly
              maxLength={10}
              placeholder="vd: 15"
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
            />
          </div>
          <div className="w-full sm:min-w-72 sm:flex-1">
            <TextField
              id="ho-so-tu-khoa"
              label="Họ tên, số điện thoại, người giám hộ"
              icon="search"
              placeholder="vd: Nguyễn Văn An, 0901..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm">
          <p className="text-slate-600">
            <strong className="text-slate-900">{visible.length}</strong> hồ sơ bệnh án
          </p>
          <ResetFiltersButton
            onClick={() => {
              setPatientId("");
              setKeyword("");
            }}
            disabled={!patientId && !keyword}
          />
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3 font-semibold">Mã hồ sơ</th>
                <th className="px-3 py-3 font-semibold">Bệnh nhân</th>
                <th className="px-3 py-3 font-semibold">Tuổi</th>
                <th className="px-3 py-3 font-semibold">Điện thoại</th>
                <th className="px-3 py-3 font-semibold">Người giám hộ</th>
                <th className="px-3 py-3 font-semibold">Ngày lập</th>
                <th className="px-5 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((r) => (
                <tr key={r.maHoSo} className="transition hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-medium tabular-nums text-slate-900">HS-{r.maHoSo}</td>
                  <td className="px-3 py-3">
                    <Link href={`/medical-records/${r.maHoSo}`} className="font-medium text-slate-900 hover:text-teal-700">
                      {r.tenNguoiDung}
                    </Link>
                    <p className="text-xs text-slate-500">
                      KH-{r.maNguoiDung}
                      {r.gioiTinh && ` · ${GENDER_LABELS[r.gioiTinh]}`}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-slate-700">
                    {formatAge(r.ngaySinh, today)}
                    <p className="text-xs tabular-nums text-slate-500">{formatDate(r.ngaySinh)}</p>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-700">{r.soDienThoai ?? "—"}</td>
                  <td className="px-3 py-3 text-slate-700">{r.nguoiGiamHo ?? "—"}</td>
                  <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-700">
                    {formatDate(r.ngayLap)}
                    <p className="text-xs text-slate-500">{r.tenNhanVien}</p>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-2">
                      <Link href={`/medical-records/${r.maHoSo}`} className={actionClass}>
                        <Icon name="fileHeart" className="size-3.5" />
                        Xem hồ sơ
                      </Link>
                      <Link href={`/medical-records/${r.maHoSo}/prescribe`} className={actionClass}>
                        <Icon name="clipboardCheck" className="size-3.5" />
                        Kê đơn
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {visible.length === 0 && (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Icon name="fileHeart" className="size-6" />
            </div>
            <p className="mt-3 font-medium text-slate-900">Không tìm thấy hồ sơ bệnh án</p>
            <p className="mt-1 text-sm text-slate-500">Kiểm tra lại ID bệnh nhân hoặc từ khóa tìm kiếm.</p>
          </div>
        )}
      </section>
    </div>
  );
}
