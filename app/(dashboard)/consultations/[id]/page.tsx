import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConsultationDetail } from "@/components/consultations/consultation-detail";
import { consultationParams, findConsultation } from "@/lib/consultations";
import { mockStaffDetail } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Chi tiết câu hỏi",
};

export function generateStaticParams() {
  return consultationParams();
}

export default async function ConsultationDetailPage({ params }: PageProps<"/consultations/[id]">) {
  const { id } = await params;
  const question = findConsultation(id);
  if (!question) notFound();
  return <ConsultationDetail question={question} canDelete={mockStaffDetail.tenVaiTro === "ADMIN"} />;
}
