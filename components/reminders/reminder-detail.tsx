"use client";

import Link from "next/link";
import { useCallback, useState, type ReactNode } from "react";
import { AuthResult, primaryActionClass } from "@/components/auth/auth-result";
import { PageHeader, primaryLinkClass, secondaryLinkClass } from "@/components/dashboard/page-header";
import { Icon, type IconName } from "@/components/icon";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormAlert, FormSuccess } from "@/components/ui/form-field";
import { formatDate, formatDateTime, RECORD_TYPE } from "@/lib/format";
import type { PlannedDose } from "@/lib/mock-medical";
import type { NhacLichTiemResponse } from "@/lib/reminders";
import { deleteReminderAction, sendReminderAction } from "@/lib/api/staff-care-actions";
import type { NguoiDungResponse } from "@/lib/types";
import { SendStatusBadge } from "./reminder-list";

const dangerButtonClass =
  "inline-flex h-10 items-center gap-2 rounded-lg border border-rose-200 bg-white px-4 text-sm font-medium text-rose-600 shadow-sm transition hover:bg-rose-50";

function Info({ icon, label, children }: { icon: IconName; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
        <Icon name={icon} className="size-4.5" />
      </div>
      <div className="min-w-0">
        <dt className="text-xs text-slate-500">{label}</dt>
        <dd className="mt-0.5 break-words text-sm font-medium text-slate-900">
          {children || <span className="font-normal text-slate-400">Chưa có</span>}
        </dd>
      </div>
    </div>
  );
}

interface ReminderDetailProps {
  reminder: NhacLichTiemResponse;
  customer: NguoiDungResponse | null;
  doses: PlannedDose[];
}

export function ReminderDetail({ reminder: initial, customer, doses }: ReminderDetailProps) {
  const [reminder, setReminder] = useState(initial);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const closeDialog = useCallback(() => setConfirming(false), []);
  const sent = reminder.trangThaiGui === "DA_GUI";

  async function send() {
    setSending(true);
    setNotice(null);
    setError(null);
    const result = await sendReminderAction(reminder);
    setSending(false);
    if (!result.ok) {
      setError(result.error.message);
      return;
    }
    setReminder(result.data);
    if (result.data.trangThaiGui === "DA_GUI") setNotice(`Đã gửi email nhắc lịch tới ${result.data.email}.`);
    else setError(`Gửi thất bại: ${result.data.loiGui}`);
  }

  async function confirmDelete() {
    setDeleting(true);
    const result = await deleteReminderAction(reminder);
    setDeleting(false);
    if (!result.ok) return;
    setConfirming(false);
    setDeleted(true);
  }

  if (deleted) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <PageHeader title="Đã xóa nhắc lịch" backHref="/reminders" backLabel="Quay lại danh sách nhắc lịch" />
        <Card title="Xóa nhắc lịch">
          <div className="p-6">
            <AuthResult
              icon="checkCircle"
              tone="success"
              title="Đã xóa nhắc lịch"
              actions={
                <Link href="/reminders" className={primaryActionClass}>
                  Về danh sách nhắc lịch
                </Link>
              }
            >
              <p>
                Nhắc lịch NL-{reminder.maNhacLich} của <strong className="text-slate-900">{reminder.tenNguoiDung}</strong>{" "}
                đã được xóa.
              </p>
            </AuthResult>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title={`Nhắc lịch NL-${reminder.maNhacLich}`}
        description={`${reminder.tenNguoiDung} · ${reminder.tuDong ? "hệ thống tự tạo" : `tạo bởi ${reminder.tenNhanVien ?? "nhân viên"}`}`}
        backHref="/reminders"
        backLabel="Quay lại danh sách nhắc lịch"
        actions={
          <>
            {!sent && (
              <button type="button" className={primaryLinkClass} onClick={send} disabled={sending}>
                <Icon name={sending ? "loader" : "mail"} className={`size-4 ${sending ? "animate-spin" : ""}`} />
                {sending ? "Đang gửi..." : "Gửi ngay"}
              </button>
            )}
            {!sent && (
              <Link href={`/reminders/${reminder.maNhacLich}/edit`} className={secondaryLinkClass}>
                <Icon name="pencil" className="size-4" />
                Sửa
              </Link>
            )}
            <button type="button" className={dangerButtonClass} onClick={() => setConfirming(true)}>
              <Icon name="trash" className="size-4" />
              Xóa
            </button>
          </>
        }
      />

      <FormSuccess message={notice} />
      <FormAlert message={error} />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Thông tin gửi" className="lg:col-span-2" headerExtra={<SendStatusBadge status={reminder.trangThaiGui} />}>
          <dl className="grid gap-5 p-5 sm:grid-cols-2">
            <Info icon="user" label="Khách hàng">
              <Link href={`/customers/${reminder.maNguoiDung}`} className="hover:text-teal-700">
                {reminder.tenNguoiDung}
              </Link>
            </Info>
            <Info icon="phone" label="Số điện thoại">
              {customer?.soDienThoai && <span className="tabular-nums">{customer.soDienThoai}</span>}
            </Info>
            <Info icon="mail" label="Email nhận">
              {reminder.email}
            </Info>
            <Info icon="clock" label="Thời gian gửi dự kiến">
              <span className="tabular-nums">{formatDateTime(reminder.thoiGianGui)}</span>
            </Info>
            <Info icon="checkCircle" label="Đã gửi lúc">
              {reminder.thoiGianDaGui && <span className="tabular-nums">{formatDateTime(reminder.thoiGianDaGui)}</span>}
            </Info>
            <Info icon="stethoscope" label="Người tạo">
              {reminder.tuDong ? "Hệ thống (nhắc tự động trước 3 ngày)" : reminder.tenNhanVien}
            </Info>
            <div className="sm:col-span-2">
              <Info icon="message" label="Lời nhắn thêm">
                {reminder.ghiChu && <span className="whitespace-pre-line font-normal">{reminder.ghiChu}</span>}
              </Info>
            </div>
            {reminder.loiGui && (
              <div className="sm:col-span-2">
                <div className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  <Icon name="alertCircle" className="mt-0.5 size-4 shrink-0" />
                  <div>
                    <p className="font-medium">Lỗi gửi: {reminder.loiGui}</p>
                    <p className="mt-0.5">
                      {customer?.soDienThoai
                        ? `Liên hệ khách qua số ${customer.soDienThoai} hoặc sửa email nhận rồi gửi lại.`
                        : "Sửa email nhận rồi gửi lại."}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </dl>
        </Card>

        <Card title="Mũi tiêm dự kiến" description="Nội dung chính của email nhắc lịch" className="h-fit">
          {doses.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-slate-500">Khách hàng không còn mũi tiêm dự kiến.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {doses.map((d) => (
                <li key={d.maChiTiet} className="flex items-start justify-between gap-3 px-5 py-3 text-sm">
                  <div>
                    <p className="font-medium text-slate-900">{d.tenVacXin}</p>
                    <p className="text-xs text-slate-500">{d.lieuLuong ?? "—"}</p>
                  </div>
                  <div className="text-right">
                    <p className="tabular-nums text-slate-700">{formatDate(d.thoiGianTiemDuKien)}</p>
                    <span
                      className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${RECORD_TYPE[d.loaiBanGhi].className}`}
                    >
                      {RECORD_TYPE[d.loaiBanGhi].label}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <ConfirmDialog
        open={confirming}
        title="Xóa nhắc lịch?"
        confirmLabel="Xóa nhắc lịch"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={closeDialog}
      >
        <p>
          Nhắc lịch NL-{reminder.maNhacLich} của <strong>{reminder.tenNguoiDung}</strong>
          {reminder.trangThaiGui === "CHO_GUI" ? " sẽ không được gửi nữa." : " sẽ bị ẩn khỏi danh sách."}
        </p>
      </ConfirmDialog>
    </div>
  );
}
