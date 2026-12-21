import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { CompleteForm } from "@/components/registrations/complete-form";
import { mockVaccines } from "@/lib/mock-data";
import { mockRegistrations } from "@/lib/registrations";

export const metadata: Metadata = {
  title: "Ghi nhận đã tiêm",
};

export function generateStaticParams() {
  return mockRegistrations.map((r) => ({ id: String(r.maDangKy) }));
}

export default async function CompleteRegistrationPage({ params }: PageProps<"/registrations/[id]/complete">) {
  const { id } = await params;
  const registration = mockRegistrations.find((r) => String(r.maDangKy) === id);
  if (!registration) notFound();

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Ghi nhận đã tiêm"
        description={`${registration.tenNguoiDung} · ${registration.tenVacXin} · ${registration.soLuong} mũi. Hệ thống sẽ xuất kho và ghi vào hồ sơ bệnh án.`}
        backHref={`/registrations/${registration.maDangKy}`}
        backLabel="Quay lại chi tiết đăng ký"
      />
      <CompleteForm
        registration={registration}
        vaccine={mockVaccines.find((v) => v.maVacXin === registration.maVacXin) ?? null}
      />
    </div>
  );
}
