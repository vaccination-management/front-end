import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EpidemicDetail } from "@/components/epidemics/epidemic-detail";
import { epidemicParams, findEpidemic } from "@/lib/epidemics";
import { mockStaffDetail, mockVaccines } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Chi tiết dịch bệnh",
};

export function generateStaticParams() {
  return epidemicParams();
}

export default async function EpidemicDetailPage({ params }: PageProps<"/epidemics/[id]">) {
  const { id } = await params;
  const epidemic = findEpidemic(id);
  if (!epidemic) notFound();
  const vaccine = mockVaccines.find((v) => v.maVacXin === epidemic.maVacXinPhong) ?? null;
  return (
    <EpidemicDetail
      epidemic={epidemic}
      vaccine={vaccine}
      canManage={["ADMIN", "NV_Y_TE"].includes(mockStaffDetail.tenVaiTro)}
    />
  );
}
