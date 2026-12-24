"use client";

import Link from "next/link";
import { useCallback, useState, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/icon";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormSuccess } from "@/components/ui/form-field";
import { formatAge, formatDate, formatDateTime, GENDER_LABELS, RECORD_TYPE } from "@/lib/format";
import { deleteVaccinationHistoryAction } from "@/lib/api/staff-medical-actions";
import { computeNextDoses } from "@/lib/mock-medical";
import type { HoSoBenhAnResponse, LichSuTiemKeDonResponse, LoaiBanGhi, NguoiDungResponse } from "@/lib/types";
import { useNowIsoDateTime, useTodayIso } from "@/lib/use-today";

function InfoRow({ icon, label, children }: { icon: IconName; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
        <Icon name={icon} className="size-4.5" />
      </div>
      <div className="min-w-0">
        <dt className="text-xs text-slate-500">{label}</dt>
        <dd className="mt-0.5 break-words text-sm font-medium text-slate-900">
          {children || <span className="font-normal text-slate-400">Chưa cập nhật</span>}
        </dd>
      </div>
    </div>
  );
}

function RecordTypeBadge({ type }: { type: LoaiBanGhi }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${RECORD_TYPE[type].className}`}
    >
      {RECORD_TYPE[type].label}
    </span>
  );
}

type HistoryFilter = "ALL" | LoaiBanGhi;

const historyFilters: { value: HistoryFilter; label: string }[] = [
  { value: "ALL", label: "Tất cả" },
  { value: "TIEM", label: "Mũi đã tiêm" },
  { value: "KE_DON", label: "Kê đơn" },
];

const iconButton =
  "inline-flex size-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

interface RecordDetailProps {
  record: HoSoBenhAnResponse;
  patient: NguoiDungResponse | null;
  histories: LichSuTiemKeDonResponse[];
  canDeleteHistory: boolean;
}

export function RecordDetail({ record, patient, histories: initialHistories, canDeleteHistory }: RecordDetailProps) {
  const today = useTodayIso();
  const now = useNowIsoDateTime();
  const [filter, setFilter] = useState<HistoryFilter>("ALL");
  const [histories, setHistories] = useState(initialHistories);
  const [pendingDelete, setPendingDelete] = useState<LichSuTiemKeDonResponse | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const closeDialog = useCallback(() => setPendingDelete(null), []);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    setDeleteError(null);
    const result = await deleteVaccinationHistoryAction(pendingDelete);
    setDeleting(false);
    if (!result.ok) {
      setDeleteError(result.error.message);
      return;
    }
    setHistories((prev) => prev.filter((h) => h.maChiTiet !== pendingDelete.maChiTiet));
    setNotice(`Đã xóa bản ghi ${RECORD_TYPE[pendingDelete.loaiBanGhi].label.toLowerCase()} ${pendingDelete.tenVacXin}.`);
    setPendingDelete(null);
  }
  const nextDoses = computeNextDoses(histories);
  const sorted = [...histories].sort((a, b) => b.thoiGianTiem.localeCompare(a.thoiGianTiem));
  const visible = filter === "ALL" ? sorted : sorted.filter((h) => h.loaiBanGhi === filter);
  const shotCount = histories.filter((h) => h.loaiBanGhi === "TIEM").length;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Thông tin bệnh nhân" description={`Mã khách hàng KH-${record.maNguoiDung}`} className="lg:col-span-2">
          <dl className="grid gap-5 p-5 sm:grid-cols-2">
            <InfoRow icon="user" label="Họ và tên">
              {record.tenNguoiDung}
            </InfoRow>
            <InfoRow icon="users" label="Giới tính">
              {record.gioiTinh ? GENDER_LABELS[record.gioiTinh] : null}
            </InfoRow>
            <InfoRow icon="calendar" label="Tuổi">
              {record.ngaySinh ? `${formatAge(record.ngaySinh, today)} (sinh ${formatDate(record.ngaySinh)})` : null}
            </InfoRow>
            <InfoRow icon="shieldPlus" label="Người giám hộ">
              {record.nguoiGiamHo}
            </InfoRow>
            <InfoRow icon="mapPin" label="Địa chỉ">
              {patient?.diaChi}
            </InfoRow>
            <InfoRow icon="phone" label="Điện thoại">
              {record.soDienThoai && <span className="tabular-nums">{record.soDienThoai}</span>}
            </InfoRow>
          </dl>
        </Card>

        <Card title="Hồ sơ bệnh án" description={`Mã hồ sơ HS-${record.maHoSo}`}>
          <dl className="space-y-4 p-5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Ngày lập</dt>
              <dd className="font-medium tabular-nums text-slate-900">{formatDate(record.ngayLap)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Bác sĩ lập</dt>
              <dd className="font-medium text-slate-900">{record.tenNhanVien ?? "—"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Số mũi đã tiêm</dt>
              <dd className="font-medium tabular-nums text-slate-900">{shotCount}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Ghi chú</dt>
              <dd className="mt-1 rounded-lg bg-amber-50 px-3 py-2 text-amber-900">
                {record.ghiChu ?? <span className="text-slate-400">Không có ghi chú</span>}
              </dd>
            </div>
          </dl>
        </Card>
      </div>

      <Card
        title="Vắc xin cần tiêm"
        description="Theo đơn kê và lịch hẹn mũi tiếp theo"
        headerExtra={
          <Link
            href={`/medical-records/${record.maHoSo}/prescribe`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold text-teal-700 transition hover:bg-teal-50"
          >
            <Icon name="plus" className="size-4" />
            Kê đơn
          </Link>
        }
      >
        {nextDoses.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-slate-500">Chưa có vắc xin nào cần tiêm tiếp.</p>
        ) : (
          <ul className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3">
            {nextDoses.map((dose) => {
              const overdue = !!now && dose.thoiGianTiemDuKien.slice(0, 16) < now;
              return (
                <li
                  key={dose.maChiTiet}
                  className={`rounded-xl border p-4 ${overdue ? "border-rose-200 bg-rose-50/50" : "border-slate-200"}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-slate-900">{dose.tenVacXin}</p>
                    {overdue && (
                      <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-700">
                        Quá hạn
                      </span>
                    )}
                  </div>
                  <p className={`mt-1 text-sm tabular-nums ${overdue ? "font-medium text-rose-700" : "text-slate-700"}`}>
                    Dự kiến: {formatDateTime(dose.thoiGianTiemDuKien)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {dose.loaiBanGhi === "KE_DON" ? "Theo đơn kê" : "Hẹn mũi tiếp theo"}
                    {dose.lieuLuong && ` · ${dose.lieuLuong}`}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <FormSuccess message={notice} />

      <Card
        title="Lịch sử tiêm & kê đơn"
        description={`${histories.length} bản ghi`}
        headerExtra={
          <div className="flex shrink-0 rounded-lg bg-slate-100 p-1" role="group" aria-label="Lọc theo loại bản ghi">
            {historyFilters.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setFilter(f.value)}
                aria-pressed={filter === f.value}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                  filter === f.value ? "bg-white text-teal-800 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1060px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3 font-semibold">Loại</th>
                <th className="px-3 py-3 font-semibold">Vắc xin</th>
                <th className="px-3 py-3 font-semibold">Thời gian</th>
                <th className="px-3 py-3 font-semibold">Liều lượng / số lô</th>
                <th className="px-3 py-3 font-semibold">Phản ứng sau tiêm</th>
                <th className="px-3 py-3 font-semibold">Hẹn mũi tiếp</th>
                <th className="px-3 py-3 font-semibold">Thực hiện</th>
                <th className="px-5 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((h) => (
                <tr key={h.maChiTiet} className="align-top transition hover:bg-slate-50/70">
                  <td className="px-5 py-3">
                    <RecordTypeBadge type={h.loaiBanGhi} />
                  </td>
                  <td className="px-3 py-3 font-medium text-slate-900">{h.tenVacXin}</td>
                  <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-700">{formatDateTime(h.thoiGianTiem)}</td>
                  <td className="px-3 py-3 text-slate-700">
                    {h.lieuLuong ?? "—"}
                    {h.soLo && <p className="text-xs tabular-nums text-slate-500">Lô {h.soLo}</p>}
                  </td>
                  <td className="max-w-56 px-3 py-3">
                    {h.loaiBanGhi === "KE_DON" ? (
                      <span className="text-slate-400">—</span>
                    ) : h.phanUngSauTiem ? (
                      <span className="text-amber-800">{h.phanUngSauTiem}</span>
                    ) : (
                      <span className="text-emerald-700">Bình thường</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-700">
                    {h.thoiGianTiemTiepTheo ? formatDateTime(h.thoiGianTiemTiepTheo) : "—"}
                  </td>
                  <td className="px-3 py-3 text-slate-700">
                    {h.tenNhanVien ?? "—"}
                    {h.diaDiem && <p className="text-xs text-slate-500">{h.diaDiem}</p>}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      <Link
                        href={`/medical-records/${record.maHoSo}/histories/${h.maChiTiet}/edit`}
                        className={iconButton}
                        title="Sửa bản ghi"
                      >
                        <Icon name="pencil" className="size-4" />
                        <span className="sr-only">Sửa bản ghi</span>
                      </Link>
                      {canDeleteHistory && (
                        <button
                          type="button"
                          className={`${iconButton} hover:bg-rose-50 hover:text-rose-600`}
                          disabled={h.maLoKho != null}
                          title={
                            h.maLoKho != null
                              ? `Mũi tiêm đã xuất kho từ lô ${h.soLo}, không thể xóa`
                              : "Xóa bản ghi"
                          }
                          onClick={() => {
                            setNotice(null);
                            setDeleteError(null);
                            setPendingDelete(h);
                          }}
                        >
                          <Icon name="trash" className="size-4" />
                          <span className="sr-only">Xóa bản ghi</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {visible.length === 0 && (
          <p className="px-5 py-10 text-center text-sm text-slate-500">Chưa có bản ghi nào.</p>
        )}
      </Card>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Xóa bản ghi?"
        confirmLabel="Xóa bản ghi"
        loading={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onClose={closeDialog}
      >
        <p>
          Bản ghi {pendingDelete && RECORD_TYPE[pendingDelete.loaiBanGhi].label.toLowerCase()}{" "}
          <strong>{pendingDelete?.tenVacXin}</strong> lúc {formatDateTime(pendingDelete?.thoiGianTiem)} sẽ bị xóa khỏi
          hồ sơ. Lịch hẹn mũi tiếp theo của bản ghi này (nếu có) cũng không còn được nhắc.
        </p>
      </ConfirmDialog>
    </div>
  );
}
