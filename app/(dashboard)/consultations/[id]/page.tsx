import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConsultationDetail } from "@/components/consultations/consultation-detail";
import { getConsultation } from "@/lib/api/staff-care";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Chi tiết câu hỏi",
};

export default async function ConsultationDetailPage({ params }: PageProps<"/consultations/[id]">) {
  const account = await requireStaff();
  const { id } = await params;
  const question = await getConsultation(id);
  if (!question) notFound();
  return <ConsultationDetail question={question} canDelete={account.tenVaiTro === "ADMIN"} />;
}
