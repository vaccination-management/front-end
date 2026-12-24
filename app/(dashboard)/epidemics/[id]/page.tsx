import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EpidemicDetail } from "@/components/epidemics/epidemic-detail";
import { getEpidemic, getVaccines } from "@/lib/api/staff-care";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Chi tiết dịch bệnh",
};

export default async function EpidemicDetailPage({ params }: PageProps<"/epidemics/[id]">) {
  const account = await requireStaff();
  const { id } = await params;
  const [epidemic, vaccines] = await Promise.all([getEpidemic(id), getVaccines()]);
  if (!epidemic) notFound();
  const vaccine = vaccines.find((v) => v.maVacXin === epidemic.maVacXinPhong) ?? null;
  return (
    <EpidemicDetail
      epidemic={epidemic}
      vaccine={vaccine}
      canManage={["ADMIN", "NV_Y_TE"].includes(account.tenVaiTro)}
    />
  );
}
