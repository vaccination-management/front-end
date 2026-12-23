import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/icon";
import { ReactionForm } from "@/components/my-reactions/reaction-form";
import { getMyReactions, getMyShots, getVaccines } from "@/lib/api/customer";

export const metadata: Metadata = {
  title: "Báo phản ứng sau tiêm",
};

export default async function NewReactionPage() {
  const [shots, vaccines, reactions] = await Promise.all([getMyShots(), getVaccines(), getMyReactions()]);
  const reportedCount: Record<number, number> = {};
  for (const r of reactions) if (r.maChiTiet != null) reportedCount[r.maChiTiet] = (reportedCount[r.maChiTiet] ?? 0) + 1;
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/my-reactions"
        className="mb-3 inline-flex items-center gap-1.5 rounded-lg py-1 pr-2 text-sm font-medium text-slate-500 transition hover:text-teal-700"
      >
        <Icon name="chevronRight" className="size-4 rotate-180" />
        Quay lại phản ứng sau tiêm
      </Link>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Báo phản ứng sau tiêm</h1>
        <p className="mt-1 text-sm text-slate-500">Thông tin giúp bác sĩ theo dõi sức khỏe của bạn và chất lượng từng lô vắc xin.</p>
      </div>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-slate-100" aria-hidden="true" />}>
        <ReactionForm shots={shots} vaccines={vaccines} reportedCount={reportedCount} />
      </Suspense>
    </div>
  );
}
