import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { ScheduleForm } from "@/components/schedules/schedule-form";
import { mockEmployees, mockVaccines } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Tạo lịch tiêm",
};

export default function NewSchedulePage() {
  const medicalStaff = mockEmployees.filter((e) => e.tenVaiTro === "NV_Y_TE" && e.trangThai === "HOAT_DONG");
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Tạo lịch tiêm"
        description="Thời gian tiêm phải ở tương lai. Khách hàng có thể đăng ký ngay sau khi lịch được tạo."
        backHref="/schedules"
        backLabel="Quay lại danh sách lịch tiêm"
      />
      <ScheduleForm schedule={null} vaccines={mockVaccines} medicalStaff={medicalStaff} />
    </div>
  );
}
