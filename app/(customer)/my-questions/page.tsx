import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { MyQuestions } from "@/components/my-questions/my-questions";
import { getMyQuestions } from "@/lib/api/customer";
import { requireCustomer } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Câu hỏi của tôi",
};

export default async function MyQuestionsPage() {
  const account = await requireCustomer();
  const questions = await getMyQuestions();
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link href="/" className="hover:text-teal-700">
          Trang chủ
        </Link>
        <Icon name="chevronRight" className="size-4" />
        <span className="font-medium text-slate-900">Câu hỏi của tôi</span>
      </nav>
      <div className="mt-3 mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Câu hỏi của tôi</h1>
        <p className="mt-1 text-sm text-slate-500">
          Xem lại các câu hỏi bạn đã gửi và câu trả lời từ đội ngũ tư vấn của trung tâm.
        </p>
      </div>
      <MyQuestions questions={questions} accountEmail={account.email} />
    </div>
  );
}
