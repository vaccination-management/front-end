"use client";

import Link from "next/link";
import { useCallback, useState, type ReactNode } from "react";
import { primaryLinkClass } from "@/components/dashboard/page-header";
import { StatusBadge } from "@/components/dashboard/widgets";
import { Icon, type IconName } from "@/components/icon";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormAlert, FormSuccess, SelectField } from "@/components/ui/form-field";
import { formatCurrency, formatDateTime } from "@/lib/format";
import {
  cancelRegistrationAction,
  confirmRegistrationAction,
  markNoShowAction,
  rescheduleRegistrationAction,
} from "@/lib/api/staff-schedules-actions";
import type { ApiResult } from "@/lib/api/server";
import { isActive } from "@/lib/registrations";
import type { DangKyTiemResponse, LichTiemChungResponse } from "@/lib/types";
import { useNowIsoDateTime } from "@/lib/use-today";

function Info({ icon, label, children }: { icon: IconName; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
        <Icon name={icon} className="size-4.5" />
      </div>
      <div className="min-w-0">
        <dt className="text-xs text-slate-500">{label}</dt>
        <dd className="mt-0.5 text-sm font-medium text-slate-900">{children}</dd>
      </div>
    </div>
  );
}

type Dialog = "cancel" | "reschedule" | "no-show" | null;

const actionButton =
  "inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-sm font-semibold shadow-sm transition disabled:cursor-not-allowed disabled:opacity-50";

interface RegistrationDetailProps {
  registration: DangKyTiemResponse;
  schedules: LichTiemChungResponse[];
}

export function RegistrationDetail({ registration: initial, schedules }: RegistrationDetailProps) {
  const [reg, setReg] = useState(initial);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [newScheduleId, setNewScheduleId] = useState("");
  const now = useNowIsoDateTime();

  const active = isActive(reg);
  const sessionPassed = !!reg.thoiGianTiem && !!now && reg.thoiGianTiem.slice(0, 16) <= now;
  const scheduleOptions = schedules.filter(
    (s) => s.maVacXin === reg.maVacXin && s.maLichTiem !== reg.maLichTiem && (!now || s.thoiGianTiem.slice(0, 16) > now),
  );

  const closeDialog = useCallback(() => {
    setDialog(null);
    setDialogError(null);
    setNewScheduleId("");
  }, []);

  async function run(action: () => Promise<ApiResult<DangKyTiemResponse>>, success: string, inDialog: boolean) {
    setBusy(true);
    setError(null);
    setNotice(null);
    setDialogError(null);
    const result = await action();
    setBusy(false);
    if (!result.ok) {
      if (inDialog) setDialogError(result.error.message);
      else setError(result.error.message);
      return;
    }
    setReg(result.data);
    setNotice(success);
    closeDialog();
  }

  function reschedule() {
    if (!newScheduleId) {
      setDialogError("Vui lòng chọn đợt tiêm mới");
      return;
    }
    run(
      () => rescheduleRegistrationAction(reg, { maLichTiem: Number(newScheduleId) }),
      "Đã đổi sang đợt tiêm mới. Đăng ký cần được xác nhận lại.",
      true,
    );
  }

  return (
    <div className="space-y-6">
      <FormSuccess message={notice} />
      <FormAlert message={error} />

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-500">Trạng thái</span>
          <StatusBadge status={reg.trangThai} />
        </div>
        {active ? (
          <div className="flex flex-wrap gap-2">
            {reg.trangThai === "CHO_XAC_NHAN" && (
              <button
                type="button"
                disabled={busy}
                onClick={() => run(() => confirmRegistrationAction(reg), "Đã xác nhận đăng ký.", false)}
                className={`${actionButton} border-teal-700 bg-teal-700 text-white hover:bg-teal-800`}
              >
                <Icon name="checkCircle" className="size-4" />
                Xác nhận
              </button>
            )}
            {reg.trangThai === "DA_XAC_NHAN" && (
              <Link href={`/registrations/${reg.maDangKy}/complete`} className={primaryLinkClass}>
                <Icon name="syringe" className="size-4" />
                Ghi nhận đã tiêm
              </Link>
            )}
            <button
              type="button"
              disabled={busy}
              onClick={() => setDialog("reschedule")}
              className={`${actionButton} border-slate-300 bg-white text-slate-700 hover:bg-slate-50`}
            >
              <Icon name="calendar" className="size-4" />
              {reg.maLichTiem ? "Đổi lịch" : "Chọn đợt tiêm"}
            </button>
            <button
              type="button"
              disabled={busy || !sessionPassed}
              title={sessionPassed ? undefined : "Chỉ đánh dấu vắng mặt khi đợt tiêm đã diễn ra"}
              onClick={() => setDialog("no-show")}
              className={`${actionButton} border-slate-300 bg-white text-slate-700 hover:bg-slate-50`}
            >
              <Icon name="user" className="size-4" />
              Vắng mặt
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setDialog("cancel")}
              className={`${actionButton} border-rose-200 bg-white text-rose-600 hover:bg-rose-50`}
            >
              <Icon name="x" className="size-4" />
              Hủy đăng ký
            </button>
          </div>
        ) : (
          <p className="text-sm text-slate-500">Đăng ký đã kết thúc, không còn thao tác nào.</p>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Khách hàng">
          <dl className="space-y-4 p-5">
            <Info icon="user" label="Họ và tên">
              {reg.tenNguoiDung}
            </Info>
            <Info icon="phone" label="Điện thoại">
              <span className="tabular-nums">{reg.soDienThoai ?? "—"}</span>
            </Info>
            <Info icon="keyRound" label="Mã khách hàng">
              KH-{reg.maNguoiDung}
            </Info>
          </dl>
        </Card>
        <Card title="Vắc xin & thanh toán">
          <dl className="space-y-4 p-5">
            <Info icon="vial" label="Vắc xin">
              {reg.tenVacXin}
            </Info>
            <Info icon="syringe" label="Số mũi trong đợt">
              <span className="tabular-nums">{reg.soLuong}</span> × {formatCurrency(reg.giaBan)}
            </Info>
            <Info icon="wallet" label="Thành tiền">
              <span className="text-base font-bold tabular-nums text-teal-800">{formatCurrency(reg.thanhTien)}</span>
            </Info>
          </dl>
        </Card>
        <Card title="Đợt tiêm">
          <dl className="space-y-4 p-5">
            {reg.thoiGianTiem ? (
              <>
                <Info icon="clock" label="Thời gian">
                  <span className="tabular-nums">{formatDateTime(reg.thoiGianTiem)}</span>
                </Info>
                <Info icon="mapPin" label="Địa điểm">
                  {reg.diaDiem}
                </Info>
              </>
            ) : (
              <p className="rounded-lg bg-amber-50 px-3 py-2.5 text-sm text-amber-800">
                Khách đăng ký theo vắc xin, chưa chọn đợt tiêm. Chọn đợt tiêm trước khi xác nhận lịch cho khách.
              </p>
            )}
            <Info icon="calendar" label="Ngày đăng ký">
              <span className="tabular-nums">{formatDateTime(reg.ngayDangKy)}</span>
            </Info>
          </dl>
        </Card>
      </div>

      <ConfirmDialog
        open={dialog === "cancel"}
        title="Hủy đăng ký tiêm?"
        confirmLabel="Hủy đăng ký"
        loading={busy}
        error={dialogError}
        onConfirm={() => run(() => cancelRegistrationAction(reg), "Đã hủy đăng ký.", true)}
        onClose={closeDialog}
      >
        Đăng ký #{reg.maDangKy} ({reg.tenVacXin}) của {reg.tenNguoiDung} sẽ bị hủy và trả lại chỗ trong đợt tiêm.
      </ConfirmDialog>

      <ConfirmDialog
        open={dialog === "no-show"}
        title="Đánh dấu vắng mặt?"
        confirmLabel="Đánh dấu vắng mặt"
        tone="primary"
        loading={busy}
        error={dialogError}
        onConfirm={() => run(() => markNoShowAction(reg), "Đã đánh dấu khách vắng mặt.", true)}
        onClose={closeDialog}
      >
        Khách {reg.tenNguoiDung} không đến tiêm vào {formatDateTime(reg.thoiGianTiem)}.
      </ConfirmDialog>

      <ConfirmDialog
        open={dialog === "reschedule"}
        title={reg.maLichTiem ? "Đổi sang đợt tiêm khác" : "Chọn đợt tiêm"}
        confirmLabel="Lưu đợt tiêm"
        tone="primary"
        loading={busy}
        error={dialogError}
        onConfirm={reschedule}
        onClose={closeDialog}
      >
        <p className="mb-3">Các đợt tiêm {reg.tenVacXin} sắp tới. Đăng ký sẽ chuyển về trạng thái chờ xác nhận.</p>
        <SelectField
          id="doi-lich"
          label="Đợt tiêm mới"
          required
          placeholder={scheduleOptions.length ? "Chọn đợt tiêm" : "Không có đợt tiêm phù hợp"}
          options={scheduleOptions.map((s) => ({
            value: String(s.maLichTiem),
            label: `${formatDateTime(s.thoiGianTiem)} · ${s.diaDiem} · còn ${s.soChoConLai ?? 0} chỗ`,
            disabled: (s.soChoConLai ?? 0) < reg.soLuong,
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
