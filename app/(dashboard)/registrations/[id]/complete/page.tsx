import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { CompleteForm } from "@/components/registrations/complete-form";
import { getRegistration, getUsableLots, getVaccines } from "@/lib/api/staff-schedules";

export const metadata: Metadata = {
  title: "Ghi nhận đã tiêm",
};

export default async function CompleteRegistrationPage({ params }: PageProps<"/registrations/[id]/complete">) {
  const { id } = await params;
  const registration = await getRegistration(id);
  if (!registration) notFound();
  const [vaccines, lots] = await Promise.all([getVaccines(), getUsableLots(registration.maDangKy)]);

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
        vaccine={vaccines.find((v) => v.maVacXin === registration.maVacXin) ?? null}
        lots={lots}
      />
    </div>
  );
}
