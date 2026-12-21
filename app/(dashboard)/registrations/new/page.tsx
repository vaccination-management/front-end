import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { RegistrationForm } from "@/components/registrations/registration-form";
import { mockVaccines } from "@/lib/mock-data";
import { mockPatients } from "@/lib/mock-medical";
import { mockRegistrations } from "@/lib/registrations";

export const metadata: Metadata = {
  title: "Đăng ký tiêm hộ khách",
};

export default function NewRegistrationPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Đăng ký tiêm hộ khách"
        description="Dùng khi khách đăng ký tại quầy hoặc qua điện thoại."
        backHref="/registrations"
        backLabel="Quay lại danh sách đăng ký"
      />
      <RegistrationForm mode="staff" customers={mockPatients} vaccines={mockVaccines} existing={mockRegistrations} />
    </div>
  );
}
