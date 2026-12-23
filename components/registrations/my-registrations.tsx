"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { primaryLinkClass } from "@/components/dashboard/page-header";
import { StatusBadge } from "@/components/dashboard/widgets";
import { Icon } from "@/components/icon";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormSuccess, SelectField } from "@/components/ui/form-field";
import { formatCurrency, formatDateTime, REGISTRATION_STATUS } from "@/lib/format";
import { cancelMyRegistrationAction, rescheduleMyRegistrationAction } from "@/lib/api/customer-actions";
import { isActive } from "@/lib/registrations";
import type { DangKyTiemResponse, LichTiemChungResponse, TrangThaiDangKy } from "@/lib/types";
import { useNowIsoDateTime } from "@/lib/use-today";

type StatusFilter = "ALL" | TrangThaiDangKy;

const filters: { value: StatusFilter; label: string }[] = [
  { value: "ALL", label: "Tất cả" },
  { value: "CHO_XAC_NHAN", label: REGISTRATION_STATUS.CHO_XAC_NHAN.label },
  { value: "DA_XAC_NHAN", label: REGISTRATION_STATUS.DA_XAC_NHAN.label },
  { value: "DA_TIEM", label: REGISTRATION_STATUS.DA_TIEM.label },
  { value: "DA_HUY", label: REGISTRATION_STATUS.DA_HUY.label },
  { value: "VANG_MAT", label: REGISTRATION_STATUS.VANG_MAT.label },
];

const actionButton =
  "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";

type Dialog = { type: "cancel" | "reschedule"; reg: DangKyTiemResponse } | null;

interface MyRegistrationsProps {
  registrations: DangKyTiemResponse[];
  schedules: LichTiemChungResponse[];
}

export function MyRegistrations({ registrations: initial, schedules }: MyRegistrationsProps) {
  const [registrations, setRegistrations] = useState(initial);
  const [filter, setFilter] = useState<StatusFilter>("ALL");
  const [dialog, setDialog] = useState<Dialog>(null);
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [newScheduleId, setNewScheduleId] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const now = useNowIsoDateTime();

  const counts = useMemo(() => {
    const map = new Map<StatusFilter, number>([["ALL", registrations.length]]);
    for (const r of registrations) map.set(r.trangThai, (map.get(r.trangThai) ?? 0) + 1);
    return map;
  }, [registrations]);
  const visible = filter === "ALL" ? registrations : registrations.filter((r) => r.trangThai === filter);
  const scheduleOptions =
    dialog?.type === "reschedule"
      ? schedules
          .filter(
            (s) =>
              s.maVacXin === dialog.reg.maVacXin &&
              s.maLichTiem !== dialog.reg.maLichTiem &&
              (!now || s.thoiGianTiem.slice(0, 16) > now),
          )
          .sort((a, b) => a.thoiGianTiem.localeCompare(b.thoiGianTiem))
      : [];

  const closeDialog = useCallback(() => {
    setDialog(null);
    setDialogError(null);
    setNewScheduleId("");
  }, []);

  function open(type: "cancel" | "reschedule", reg: DangKyTiemResponse) {
    setNotice(null);
    setDialogError(null);
    setNewScheduleId("");
    setDialog({ type, reg });
  }

  async function confirm() {
    if (!dialog) return;
    if (dialog.type === "reschedule" && !newScheduleId) {
      setDialogError("Vui lòng chọn đợt tiêm mới");
      return;
    }
    setBusy(true);
    const result =
      dialog.type === "cancel"
        ? await cancelMyRegistrationAction(dialog.reg.maDangKy)
        : await rescheduleMyRegistrationAction(dialog.reg.maDangKy, Number(newScheduleId));
    setBusy(false);
    if (!result.ok) {
      setDialogError(result.error.message);
      return;
    }
    setRegistrations((prev) => prev.map((r) => (r.maDangKy === result.data.maDangKy ? result.data : r)));
    setNotice(
      dialog.type === "cancel"
        ? `Đã hủy đăng ký tiêm ${dialog.reg.tenVacXin}.`
        : `Đã đổi sang đợt tiêm ${formatDateTime(result.data.thoiGianTiem)}. Đăng ký đang chờ trung tâm xác nhận lại.`,
    );
    closeDialog();
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 shadow-sm" role="group" aria-label="Lọc theo trạng thái">
        {filters.map((f) => {
          const active = filter === f.value;
          return (
            <button
              key={f.value}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(f.value)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                active ? "bg-teal-700 text-white shadow-sm" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              {f.label}
              <span
                className={`rounded-full px-1.5 text-xs tabular-nums ${active ? "bg-white/20" : "bg-slate-100 text-slate-500"}`}
              >
                {counts.get(f.value) ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      <FormSuccess message={notice} />

      {visible.length === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-5 py-14 text-center shadow-sm">
          <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <Icon name="calendar" className="size-6" />
          </div>
          <p className="mt-3 font-medium text-slate-900">Chưa có lịch hẹn nào</p>
          <p className="mt-1 text-sm text-slate-500">Đăng ký tiêm để giữ chỗ trong các đợt tiêm sắp tới.</p>
          <Link href="/my-registrations/new" className={`${primaryLinkClass} mt-5`}>
            <Icon name="plus" className="size-4" />
            Đăng ký tiêm
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {visible.map((r) => {
            const active = isActive(r);
            const passed = !!r.thoiGianTiem && !!now && r.thoiGianTiem.slice(0, 16) <= now;
            return (
              <li key={r.maDangKy} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">{r.tenVacXin}</p>
                    <p className="text-xs text-slate-500">
                      Mã đăng ký DK-{r.maDangKy} · đăng ký lúc {formatDateTime(r.ngayDangKy)}
                    </p>
                  </div>
                  <StatusBadge status={r.trangThai} />
                </div>
                <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                  <div>
                    <dt className="text-xs text-slate-500">Đợt tiêm</dt>
                    <dd className="mt-0.5 font-medium text-slate-900">
                      {r.thoiGianTiem ? (
                        <>
                          <span className="tabular-nums">{formatDateTime(r.thoiGianTiem)}</span>
                          <span className="block text-xs font-normal text-slate-500">{r.diaDiem}</span>
                        </>
                      ) : (
                        <span className="font-normal text-slate-500">Chưa chọn đợt tiêm</span>
                      )}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Số mũi</dt>
                    <dd className="mt-0.5 font-medium tabular-nums text-slate-900">{r.soLuong}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Thành tiền</dt>
                    <dd className="mt-0.5 font-semibold tabular-nums text-teal-800">{formatCurrency(r.thanhTien)}</dd>
                  </div>
                </dl>
                {active && (
                  <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
                    {passed && (
                      <p className="mr-auto text-xs text-amber-700">
                        Đợt tiêm đã qua. Hãy chọn đợt tiêm khác nếu bạn chưa tiêm.
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => open("reschedule", r)}
                      className={`${actionButton} border-slate-300 bg-white text-slate-700 hover:bg-slate-50`}
                    >
                      <Icon name="calendar" className="size-4" />
                      {r.maLichTiem ? "Đổi đợt tiêm" : "Chọn đợt tiêm"}
                    </button>
                    <button
                      type="button"
                      onClick={() => open("cancel", r)}
                      className={`${actionButton} border-rose-200 bg-white text-rose-600 hover:bg-rose-50`}
                    >
                      <Icon name="x" className="size-4" />
                      Hủy đăng ký
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={dialog?.type === "cancel"}
        title="Hủy đăng ký tiêm?"
        confirmLabel="Hủy đăng ký"
        loading={busy}
        error={dialogError}
        onConfirm={confirm}
        onClose={closeDialog}
      >
        Đăng ký tiêm <strong>{dialog?.reg.tenVacXin}</strong>
        {dialog?.reg.thoiGianTiem && ` lúc ${formatDateTime(dialog.reg.thoiGianTiem)}`} sẽ bị hủy và chỗ được trả lại
        cho người khác.
      </ConfirmDialog>

      <ConfirmDialog
        open={dialog?.type === "reschedule"}
        title={dialog?.reg.maLichTiem ? "Đổi sang đợt tiêm khác" : "Chọn đợt tiêm"}
        confirmLabel="Lưu đợt tiêm"
        tone="primary"
        loading={busy}
        error={dialogError}
        onConfirm={confirm}
        onClose={closeDialog}
      >
        <p className="mb-3">
          Các đợt tiêm {dialog?.reg.tenVacXin} sắp tới. Sau khi đổi, đăng ký chờ trung tâm xác nhận lại.
        </p>
        <SelectField
          id="khach-doi-lich"
          label="Đợt tiêm mới"
          required
          placeholder={scheduleOptions.length ? "Chọn đợt tiêm" : "Chưa có đợt tiêm phù hợp"}
          options={scheduleOptions.map((s) => ({
            value: String(s.maLichTiem),
            label: `${formatDateTime(s.thoiGianTiem)} · ${s.diaDiem} · còn ${s.soChoConLai ?? 0} chỗ`,
            disabled: (s.soChoConLai ?? 0) < (dialog?.reg.soLuong ?? 1),
          }))}
          value={newScheduleId}
          onChange={(e) => {
            setNewScheduleId(e.target.value);
            setDialogError(null);
          }}
        />
      </ConfirmDialog>
    </div>
  );
}
