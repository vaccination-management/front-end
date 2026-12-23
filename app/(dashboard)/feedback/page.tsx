import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { FeedbackWorkspace } from "@/components/feedback/feedback-workspace";
import { mockDirectorFeedbacks, mockFeedbackTypes, mockPostVaccinationFeedbacks } from "@/lib/feedback";
import { mockVaccines } from "@/lib/mock-data";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Phản hồi",
};

export default async function FeedbackPage() {
  const account = await requireStaff();
  const isAdmin = account.tenVaiTro === "ADMIN";
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Phản hồi"
        description={
          isAdmin
            ? "Phản ứng sau tiêm do khách hàng báo lại (truy vết theo lô vắc xin) và góp ý gửi ban giám đốc."
            : "Phản ứng sau tiêm do khách hàng báo lại, truy vết theo lô vắc xin."
        }
      />
      <FeedbackWorkspace
        postFeedbacks={mockPostVaccinationFeedbacks}
        directorFeedbacks={mockDirectorFeedbacks}
        types={mockFeedbackTypes}
        vaccines={mockVaccines}
        canViewDirector={isAdmin}
      />
    </div>
  );
}
