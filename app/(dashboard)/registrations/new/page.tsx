import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { RegistrationForm } from "@/components/registrations/registration-form";
import { getCustomers, getUpcomingSchedules, getVaccines } from "@/lib/api/staff-schedules";

export const metadata: Metadata = {
  title: "Đăng ký tiêm hộ khách",
};

export default async function NewRegistrationPage() {
  const [customers, vaccines, schedules] = await Promise.all([getCustomers(), getVaccines(), getUpcomingSchedules()]);
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Đăng ký tiêm hộ khách"
        description="Dùng khi khách đăng ký tại quầy hoặc qua điện thoại."
        backHref="/registrations"
        backLabel="Quay lại danh sách đăng ký"
      />
      <RegistrationForm mode="staff" customers={customers} vaccines={vaccines} schedules={schedules} />
    </div>
  );
}
