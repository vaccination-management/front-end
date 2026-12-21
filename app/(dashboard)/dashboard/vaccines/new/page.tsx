import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { VaccineForm } from "@/components/vaccines/vaccine-form";

export const metadata: Metadata = {
  title: "Thêm vắc xin",
};

export default function NewVaccinePage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Thêm vắc xin"
        description="Thêm vắc xin vào danh mục. Tồn kho tăng khi nhập lô tại mục Kho & lô vắc xin."
        backHref="/dashboard/vaccines"
        backLabel="Quay lại danh mục vắc xin"
      />
      <VaccineForm vaccine={null} />
    </div>
  );
}
