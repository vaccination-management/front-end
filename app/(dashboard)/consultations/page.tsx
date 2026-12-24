import type { Metadata } from "next";
import { ConsultationList } from "@/components/consultations/consultation-list";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card } from "@/components/ui/card";
import { getConsultations } from "@/lib/api/staff-care";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Tư vấn – Hỏi đáp",
};

export default async function ConsultationsPage() {
  const account = await requireStaff();
  const canManage = ["ADMIN", "NV_HO_TRO", "NV_Y_TE"].includes(account.tenVaiTro);
  const questions = canManage ? await getConsultations() : [];
  const unanswered = questions.filter((q) => q.noiDungTraLoi === null).length;
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Tư vấn – Hỏi đáp"
        description={`Câu hỏi khách hàng gửi từ trang chủ, trả lời qua email và chọn câu hay để đưa vào mục Hỏi đáp.${
          canManage && unanswered > 0 ? ` Còn ${unanswered} câu hỏi chưa trả lời.` : ""
        }`}
      />
      {canManage ? (
        <ConsultationList questions={questions} />
      ) : (
        <Card title="Không có quyền truy cập">
          <p className="px-5 py-8 text-center text-sm text-slate-500">
            Chỉ quản trị viên, nhân viên hỗ trợ khách hàng và nhân viên y tế được trả lời câu hỏi tư vấn.
          </p>
        </Card>
      )}
    </div>
  );
}
