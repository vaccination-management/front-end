import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { StaffVaccineTable } from "@/components/vaccines/staff-vaccine-table";
import { mockVaccines } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Danh mục vắc xin",
};

export default function StaffVaccinesPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Danh mục vắc xin"
        description="Thông tin vắc xin, giá bán và tồn kho còn hạn. Tồn kho chi tiết theo lô xem tại Kho & lô vắc xin."
      />
      <StaffVaccineTable vaccines={mockVaccines} />
    </div>
  );
}
