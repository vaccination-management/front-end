"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { Icon, type IconName } from "@/components/icon";
import type { PageInfo } from "@/lib/api/paging";
import type { LoaiPhanHoiResponse, PhanHoiCapCaoResponse, PhanHoiSauTiemResponse } from "@/lib/feedback";
import type { DirectorFeedbackFilters, PostFeedbackFilters } from "@/lib/list-filters";
import type { VacXinResponse } from "@/lib/types";
import { useSyncedList } from "@/lib/use-url-filters";
import { DirectorFeedbacks } from "./director-feedbacks";
import { FeedbackTypes } from "./feedback-types";
import { PostVaccinationFeedbacks } from "./post-vaccination-feedbacks";

export type FeedbackTab = "post" | "director" | "types";

export type FeedbackTabData =
  | {
      tab: "post";
      feedbacks: PhanHoiSauTiemResponse[];
      recent: PhanHoiSauTiemResponse[];
      info: PageInfo;
      filters: PostFeedbackFilters;
      vaccines: VacXinResponse[];
    }
  | { tab: "director"; feedbacks: PhanHoiCapCaoResponse[]; info: PageInfo; filters: DirectorFeedbackFilters }
  | { tab: "types"; usageByType: Record<number, number> };

interface FeedbackWorkspaceProps {
  data: FeedbackTabData;
  totals: { post: number; director: number };
  types: LoaiPhanHoiResponse[];
  canViewDirector: boolean;
}

export function FeedbackWorkspace({ data, totals, types: initialTypes, canViewDirector }: FeedbackWorkspaceProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [switching, startTransition] = useTransition();
  const [types, setTypes] = useSyncedList(initialTypes);
  const tabs: { id: FeedbackTab; label: string; icon: IconName; count?: number }[] = [
    { id: "post", label: "Phản hồi sau tiêm", icon: "syringe", count: totals.post },
    ...(canViewDirector
      ? [
          { id: "director" as const, label: "Góp ý ban giám đốc", icon: "messageHeart" as const, count: totals.director },
          { id: "types" as const, label: "Loại phản hồi", icon: "clipboardCheck" as const },
        ]
      : []),
  ];

  function open(tab: FeedbackTab) {
    if (tab === data.tab) return;
    startTransition(() => router.replace(tab === "post" ? pathname : `${pathname}?tab=${tab}`, { scroll: false }));
  }

  return (
    <div className="space-y-6">
      {tabs.length > 1 && (
        <div className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 shadow-sm" role="tablist">
          {tabs.map((t) => {
            const active = data.tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => open(t.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                  active ? "bg-teal-700 text-white shadow-sm" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon name={t.icon} className="size-4" />
                {t.label}
                {t.count !== undefined && <span className="tabular-nums opacity-80">{t.count}</span>}
              </button>
            );
          })}
        </div>
      )}
      <div role="tabpanel" className={`transition-opacity ${switching ? "opacity-60" : ""}`}>
        {data.tab === "post" && (
          <PostVaccinationFeedbacks
            key={data.tab}
            feedbacks={data.feedbacks}
            recent={data.recent}
            info={data.info}
            filters={data.filters}
            vaccines={data.vaccines}
          />
        )}
        {data.tab === "director" && (
          <DirectorFeedbacks key={data.tab} feedbacks={data.feedbacks} info={data.info} filters={data.filters} types={types} />
        )}
        {data.tab === "types" && <FeedbackTypes types={types} usageByType={data.usageByType} onChange={setTypes} />}
      </div>
    </div>
  );
}
