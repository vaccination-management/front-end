import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { ScheduleForm } from "@/components/schedules/schedule-form";
import { mockEmployees, mockSchedules, mockVaccines } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Sửa lịch tiêm",
};

export function generateStaticParams() {
  return mockSchedules.map((s) => ({ id: String(s.maLichTiem) }));
}

export default async function EditSchedulePage({ params }: PageProps<"/schedules/[id]/edit">) {
  const { id } = await params;
  const schedule = mockSchedules.find((s) => String(s.maLichTiem) === id);
  if (!schedule) notFound();

  const medicalStaff = mockEmployees.filter((e) => e.tenVaiTro === "NV_Y_TE" && e.trangThai === "HOAT_DONG");
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title={`Sửa lịch tiêm #${schedule.maLichTiem}`}
        description="Chỉ sửa được lịch chưa diễn ra. Khách đã đăng ký sẽ nhận email khi thời gian hoặc địa điểm thay đổi."
        backHref={`/schedules/${schedule.maLichTiem}`}
        backLabel="Quay lại chi tiết lịch tiêm"
      />
      <ScheduleForm schedule={schedule} vaccines={mockVaccines} medicalStaff={medicalStaff} />
    </div>
  );
}
