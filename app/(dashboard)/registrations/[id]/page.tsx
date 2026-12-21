import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { RegistrationDetail } from "@/components/registrations/registration-detail";
import { mockRegistrations } from "@/lib/registrations";

export const metadata: Metadata = {
  title: "Chi tiết đăng ký tiêm",
};

export function generateStaticParams() {
  return mockRegistrations.map((r) => ({ id: String(r.maDangKy) }));
}

export default async function RegistrationDetailPage({ params }: PageProps<"/registrations/[id]">) {
  const { id } = await params;
  const registration = mockRegistrations.find((r) => String(r.maDangKy) === id);
  if (!registration) notFound();

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title={`Đăng ký #${registration.maDangKy}`}
        description={`${registration.tenNguoiDung} · ${registration.tenVacXin}`}
        backHref="/registrations"
        backLabel="Quay lại danh sách đăng ký"
      />
      <RegistrationDetail registration={registration} />
    </div>
  );
}
