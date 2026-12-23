import Link from "next/link";
import { Icon } from "@/components/icon";
import { Card } from "@/components/ui/card";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/format";
import type { HoSoBenhAnResponse, LichSuTiemKeDonResponse, MuiTiemDuKienResponse } from "@/lib/types";

export function NextDosesCard({
  doses,
  showReminderLink = true,
}: {
  doses: MuiTiemDuKienResponse[];
  showReminderLink?: boolean;
}) {
  return (
    <Card title="Mũi tiêm sắp tới" description="Theo lịch hẹn và chỉ định của bác sĩ">
      {doses.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-slate-500">Bạn chưa có mũi tiêm nào cần tiêm tiếp.</p>
      ) : (
        <ul className="divide-y divide-slate-100">
          {doses.map((dose) => (
            <li key={dose.maChiTiet} className="flex items-start gap-3 px-5 py-4">
              <div
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                  dose.quaHan ? "bg-rose-50 text-rose-600" : "bg-teal-50 text-teal-700"
                }`}
              >
                <Icon name={dose.quaHan ? "alertTriangle" : "syringe"} className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-slate-900">{dose.tenVacXin}</p>
                  {dose.quaHan && (
                    <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-inset ring-rose-600/20">
                      Quá hạn
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500">{dose.phongTriBenh}</p>
                <p className={`mt-1 text-sm ${dose.quaHan ? "font-medium text-rose-700" : "text-slate-700"}`}>
                  Dự kiến: {formatDate(dose.thoiGianTiemDuKien)}
                </p>
              </div>
              <span className="shrink-0 text-sm font-medium tabular-nums text-slate-700">
                {formatCurrency(dose.giaBan)}
              </span>
            </li>
          ))}
        </ul>
      )}
      <div className="border-t border-slate-100 p-4">
        <Link
          href="/#lich-tiem"
          className="flex h-10 items-center justify-center gap-2 rounded-lg bg-teal-700 text-sm font-semibold text-white transition hover:bg-teal-800"
        >
          <Icon name="calendar" className="size-4" />
          Đặt lịch tiêm
        </Link>
        {showReminderLink && (
          <Link
            href="/my-reminders"
            className="mt-2 flex h-10 items-center justify-center gap-2 rounded-lg text-sm font-semibold text-teal-700 transition hover:bg-teal-50"
          >
            <Icon name="bell" className="size-4" />
            Nhắc lịch qua email
          </Link>
        )}
      </div>
    </Card>
  );
}

export function MedicalRecordCard({
  record,
  histories,
}: {
  record: HoSoBenhAnResponse | null;
  histories: LichSuTiemKeDonResponse[];
}) {
  const shots = histories.filter((h) => h.loaiBanGhi === "TIEM");
  return (
    <Card title="Hồ sơ tiêm chủng" description={record ? `Mã hồ sơ: HS-${record.maHoSo}` : undefined}>
      {!record ? (
        <p className="px-5 py-8 text-center text-sm text-slate-500">
          Bạn chưa có hồ sơ bệnh án. Hồ sơ sẽ được bác sĩ lập ở lần tiêm đầu tiên.
        </p>
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-3 border-b border-slate-100 px-5 py-4 text-sm">
            <div>
              <dt className="text-xs text-slate-500">Ngày lập</dt>
              <dd className="font-medium text-slate-900">{formatDate(record.ngayLap)}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Bác sĩ lập</dt>
              <dd className="font-medium text-slate-900">{record.tenNhanVien ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Số mũi đã tiêm</dt>
              <dd className="font-medium tabular-nums text-slate-900">{shots.length}</dd>
            </div>
            {record.ghiChu && (
              <div className="col-span-2">
                <dt className="text-xs text-slate-500">Ghi chú</dt>
                <dd className="text-slate-700">{record.ghiChu}</dd>
              </div>
            )}
          </dl>
          <p className="px-5 pt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">Lịch sử tiêm gần đây</p>
          <ol className="relative mx-5 mb-5 mt-3 space-y-4 border-l border-slate-200 pl-5">
            {shots.slice(0, 3).map((shot) => (
              <li key={shot.maChiTiet} className="relative">
                <span className="absolute -left-[25.5px] top-1 size-2.5 rounded-full bg-teal-600 ring-4 ring-white" />
                <p className="text-sm font-semibold text-slate-900">{shot.tenVacXin}</p>
                <p className="text-xs text-slate-500">
                  {formatDateTime(shot.thoiGianTiem)}
                  {shot.lieuLuong && ` · ${shot.lieuLuong}`}
                </p>
                {shot.soLo && <p className="text-xs text-slate-500">Số lô: {shot.soLo}</p>}
                {shot.phanUngSauTiem && (
                  <p className="mt-1 text-xs text-amber-700">Phản ứng sau tiêm: {shot.phanUngSauTiem}</p>
                )}
                <Link
                  href={`/my-reactions/new?maChiTiet=${shot.maChiTiet}`}
                  className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:text-teal-800"
                >
                  <Icon name="messageHeart" className="size-3.5" />
                  Báo phản ứng
                </Link>
              </li>
            ))}
          </ol>
          <div className="border-t border-slate-100 px-5 py-3">
            <Link
              href="/my-reactions"
              className="inline-flex items-center gap-1 text-sm font-medium text-teal-700 hover:text-teal-800"
            >
              Phản ứng sau tiêm đã báo
              <Icon name="chevronRight" className="size-4" />
            </Link>
          </div>
        </>
      )}
    </Card>
  );
}
