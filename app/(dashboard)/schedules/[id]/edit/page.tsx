import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { ScheduleForm } from "@/components/schedules/schedule-form";
import { getActiveMedicalStaff, getSchedule, getVaccines } from "@/lib/api/staff-schedules";
import { requireStaff } from "@/lib/auth/session";
import { canWriteSchedules } from "@/lib/schedule-permissions";

export const metadata: Metadata = {
  title: "Sửa lịch tiêm",
};

export default async function EditSchedulePage({ params }: PageProps<"/schedules/[id]/edit">) {
  const account = await requireStaff();
  if (!canWriteSchedules(account.tenVaiTro)) redirect("/schedules");
  const { id } = await params;
  const [schedule, vaccines, medicalStaff] = await Promise.all([getSchedule(id), getVaccines(), getActiveMedicalStaff()]);
  if (!schedule) notFound();
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title={`Sửa lịch tiêm #${schedule.maLichTiem}`}
        description="Chỉ sửa được lịch chưa diễn ra. Khách đã đăng ký sẽ nhận email khi thời gian hoặc địa điểm thay đổi."
        backHref={`/schedules/${schedule.maLichTiem}`}
        backLabel="Quay lại chi tiết lịch tiêm"
      />
      <ScheduleForm schedule={schedule} vaccines={vaccines} medicalStaff={medicalStaff} />
    </div>
  );
}
