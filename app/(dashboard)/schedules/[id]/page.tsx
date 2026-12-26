import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { PageHeader, secondaryLinkClass } from "@/components/dashboard/page-header";
import { Icon, type IconName } from "@/components/icon";
import {
  RegistrationStatusSummary,
  ScheduleRegistrationsTable,
} from "@/components/schedules/schedule-registrations";
import { Card } from "@/components/ui/card";
import { formatCurrency, formatDate, formatTime } from "@/lib/format";
import { getSchedule, getScheduleRegistrations } from "@/lib/api/staff-schedules";
import { requireStaff } from "@/lib/auth/session";
import { canWriteSchedules } from "@/lib/schedule-permissions";

export const metadata: Metadata = {
  title: "Chi tiết lịch tiêm",
};

function InfoItem({ icon, label, children }: { icon: IconName; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
        <Icon name={icon} className="size-4.5" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <div className="mt-0.5 text-sm font-medium text-slate-900">{children}</div>
      </div>
    </div>
  );
}

export default async function ScheduleDetailPage({ params }: PageProps<"/schedules/[id]">) {
  const account = await requireStaff();
  const { id } = await params;
  const schedule = await getSchedule(id);
  if (!schedule) notFound();

  const canViewRegistrations = ["ADMIN", "NV_Y_TE"].includes(account.tenVaiTro);
  const registrations = canViewRegistrations ? await getScheduleRegistrations(schedule.maLichTiem) : [];
  const canManage = canWriteSchedules(account.tenVaiTro);
  const total = schedule.soLuongDuKien ?? 0;
  const percent = total > 0 ? Math.min(100, Math.round((schedule.soChoDaDangKy / total) * 100)) : 0;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title={`${schedule.tenVacXin} · ${formatTime(schedule.thoiGianTiem)} ${formatDate(schedule.thoiGianTiem)}`}
        description={`Lịch tiêm #${schedule.maLichTiem}`}
        backHref="/schedules"
        backLabel="Quay lại danh sách lịch tiêm"
        actions={
          canManage && (
            <Link href={`/schedules/${schedule.maLichTiem}/edit`} className={secondaryLinkClass}>
              <Icon name="pencil" className="size-4" />
              Sửa lịch tiêm
            </Link>
          )
        }
      />

      <Card title="Thông tin buổi tiêm">
        <div className="grid gap-5 p-5 sm:grid-cols-2 lg:grid-cols-3">
          <InfoItem icon="vial" label="Vắc xin">
            {schedule.tenVacXin}
            <p className="text-xs font-normal text-slate-500">{schedule.phongTriBenh}</p>
          </InfoItem>
          <InfoItem icon="clock" label="Thời gian">
            <span className="tabular-nums">
              {formatTime(schedule.thoiGianTiem)} · {formatDate(schedule.thoiGianTiem)}
            </span>
          </InfoItem>
          <InfoItem icon="mapPin" label="Địa điểm">
            {schedule.diaDiem}
          </InfoItem>
          <InfoItem icon="stethoscope" label="Nhân viên phụ trách">
            {schedule.tenNhanVien ?? <span className="text-amber-700">Chưa phân công</span>}
          </InfoItem>
          <InfoItem icon="users" label="Độ tuổi khuyến nghị">
            {schedule.doTuoiKhuyenNghi ?? "—"}
          </InfoItem>
          <InfoItem icon="wallet" label="Giá bán">
            <span className="tabular-nums">{formatCurrency(schedule.giaBan)}</span>
          </InfoItem>
          <div className="sm:col-span-2 lg:col-span-3">
            <div className="flex justify-between text-sm">
              <span className="font-medium text-slate-700">Số chỗ đã đăng ký</span>
              <span className="tabular-nums text-slate-900">
                <strong>{schedule.soChoDaDangKy}</strong>/{total} · còn {schedule.soChoConLai ?? 0} chỗ
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${schedule.soChoConLai === 0 ? "bg-rose-500" : percent >= 80 ? "bg-amber-500" : "bg-teal-600"}`}
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
          {schedule.ghiChu && (
            <p className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2.5 text-sm text-amber-800 sm:col-span-2 lg:col-span-3">
              <Icon name="alertCircle" className="mt-0.5 size-4 shrink-0" />
              {schedule.ghiChu}
            </p>
          )}
        </div>
      </Card>

      <Card title="Danh sách người đăng ký" description="Sắp xếp theo thời điểm đăng ký">
        {canViewRegistrations ? (
          <>
            <div className="border-b border-slate-100 px-5 py-3">
              <RegistrationStatusSummary registrations={registrations} />
            </div>
            <ScheduleRegistrationsTable registrations={registrations} />
          </>
        ) : (
          <p className="px-5 py-8 text-center text-sm text-slate-500">
            Chỉ quản trị viên và nhân viên y tế được xem danh sách người đăng ký theo lịch. Xem đăng ký tại mục Đăng ký
            tiêm.
          </p>
        )}
      </Card>
    </div>
  );
}
