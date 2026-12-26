import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { ScheduleForm } from "@/components/schedules/schedule-form";
import { getActiveMedicalStaff, getVaccines } from "@/lib/api/staff-schedules";
import { redirect } from "next/navigation";
import { requireStaff } from "@/lib/auth/session";
import { canWriteSchedules } from "@/lib/schedule-permissions";

export const metadata: Metadata = {
  title: "Tạo lịch tiêm",
};

export default async function NewSchedulePage() {
  const account = await requireStaff();
  if (!canWriteSchedules(account.tenVaiTro)) redirect("/schedules");
  const [vaccines, medicalStaff] = await Promise.all([getVaccines(), getActiveMedicalStaff()]);
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Tạo lịch tiêm"
        description="Thời gian tiêm phải ở tương lai. Khách hàng có thể đăng ký ngay sau khi lịch được tạo."
        backHref="/schedules"
        backLabel="Quay lại danh sách lịch tiêm"
      />
      <ScheduleForm schedule={null} vaccines={vaccines} medicalStaff={medicalStaff} />
    </div>
  );
}
