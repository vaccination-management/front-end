import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { FeedbackWorkspace } from "@/components/feedback/feedback-workspace";
import { mockDirectorFeedbacks, mockFeedbackTypes, mockPostVaccinationFeedbacks } from "@/lib/feedback";
import { mockStaffDetail, mockVaccines } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Phản hồi",
};

export default function FeedbackPage() {
  const isAdmin = mockStaffDetail.tenVaiTro === "ADMIN";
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
