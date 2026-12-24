import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, primaryLinkClass } from "@/components/dashboard/page-header";
import { Icon } from "@/components/icon";
import { RegistrationList } from "@/components/registrations/registration-list";
import { getRegistrations, getVaccines } from "@/lib/api/staff-schedules";

export const metadata: Metadata = {
  title: "Đăng ký tiêm",
};

export default async function RegistrationsPage() {
  const [registrations, vaccines] = await Promise.all([getRegistrations(), getVaccines()]);
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Đăng ký tiêm"
        description="Xác nhận, đổi lịch, hủy và ghi nhận mũi tiêm cho các đăng ký của khách hàng."
        actions={
          <Link href="/registrations/new" className={primaryLinkClass}>
            <Icon name="plus" className="size-4" />
            Đăng ký hộ khách
          </Link>
        }
      />
      <RegistrationList registrations={registrations} vaccines={vaccines} />
    </div>
  );
}
