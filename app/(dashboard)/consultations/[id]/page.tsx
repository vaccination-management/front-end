import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConsultationDetail } from "@/components/consultations/consultation-detail";
import { consultationParams, findConsultation } from "@/lib/consultations";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Chi tiết câu hỏi",
};

export function generateStaticParams() {
  return consultationParams();
}

export default async function ConsultationDetailPage({ params }: PageProps<"/consultations/[id]">) {
  const account = await requireStaff();
  const { id } = await params;
  const question = findConsultation(id);
  if (!question) notFound();
  return <ConsultationDetail question={question} canDelete={account.tenVaiTro === "ADMIN"} />;
}
