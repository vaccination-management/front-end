import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { MyFeedback } from "@/components/my-feedback/my-feedback";
import { getFeedbackTypes, getMyDirectorFeedbacks } from "@/lib/api/customer";

export const metadata: Metadata = {
  title: "Góp ý cho trung tâm",
};

export default async function MyFeedbackPage() {
  const [feedbacks, types] = await Promise.all([getMyDirectorFeedbacks(), getFeedbackTypes()]);
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link href="/" className="hover:text-teal-700">
          Trang chủ
        </Link>
        <Icon name="chevronRight" className="size-4" />
        <span className="font-medium text-slate-900">Góp ý cho trung tâm</span>
      </nav>
      <div className="mt-3 mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Góp ý cho trung tâm</h1>
        <p className="mt-1 text-sm text-slate-500">
          Ý kiến về dịch vụ, thái độ nhân viên, cơ sở vật chất hay giá cả. Phản ứng sau tiêm vui lòng báo tại{" "}
          <Link href="/my-reactions" className="font-medium text-teal-700 hover:text-teal-800">
            Phản ứng sau tiêm
          </Link>
          .
        </p>
      </div>
      <MyFeedback feedbacks={feedbacks} types={types} />
    </div>
  );
}
