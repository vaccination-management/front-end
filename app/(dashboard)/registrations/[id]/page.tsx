import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { RegistrationDetail } from "@/components/registrations/registration-detail";
import { getRegistration, getUpcomingSchedules } from "@/lib/api/staff-schedules";

export const metadata: Metadata = {
  title: "Chi tiết đăng ký tiêm",
};

export default async function RegistrationDetailPage({ params }: PageProps<"/registrations/[id]">) {
  const { id } = await params;
  const [registration, schedules] = await Promise.all([getRegistration(id), getUpcomingSchedules()]);
  if (!registration) notFound();

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title={`Đăng ký #${registration.maDangKy}`}
        description={`${registration.tenNguoiDung} · ${registration.tenVacXin}`}
        backHref="/registrations"
        backLabel="Quay lại danh sách đăng ký"
      />
      <RegistrationDetail registration={registration} schedules={schedules} />
    </div>
  );
}
