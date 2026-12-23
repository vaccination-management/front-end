"use client";

import { useState } from "react";
import { Icon, type IconName } from "@/components/icon";
import type { LoaiPhanHoiResponse, PhanHoiCapCaoResponse, PhanHoiSauTiemResponse } from "@/lib/feedback";
import type { VacXinResponse } from "@/lib/types";
import { DirectorFeedbacks } from "./director-feedbacks";
import { FeedbackTypes } from "./feedback-types";
import { PostVaccinationFeedbacks } from "./post-vaccination-feedbacks";

type Tab = "post" | "director" | "types";

interface FeedbackWorkspaceProps {
  postFeedbacks: PhanHoiSauTiemResponse[];
  directorFeedbacks: PhanHoiCapCaoResponse[];
  types: LoaiPhanHoiResponse[];
  vaccines: VacXinResponse[];
  canViewDirector: boolean;
}

export function FeedbackWorkspace({
  postFeedbacks,
  directorFeedbacks,
  types: initialTypes,
  vaccines,
  canViewDirector,
}: FeedbackWorkspaceProps) {
  const [tab, setTab] = useState<Tab>("post");
  const [types, setTypes] = useState(initialTypes);
  const tabs: { id: Tab; label: string; icon: IconName; count?: number }[] = [
    { id: "post", label: "Phản hồi sau tiêm", icon: "syringe", count: postFeedbacks.length },
    ...(canViewDirector
      ? [
          { id: "director" as const, label: "Góp ý ban giám đốc", icon: "messageHeart" as const, count: directorFeedbacks.length },
          { id: "types" as const, label: "Loại phản hồi", icon: "clipboardCheck" as const },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      {tabs.length > 1 && (
        <div className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 shadow-sm" role="tablist">
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.id)}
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
      <div role="tabpanel">
        {tab === "post" && <PostVaccinationFeedbacks feedbacks={postFeedbacks} vaccines={vaccines} />}
        {tab === "director" && <DirectorFeedbacks feedbacks={directorFeedbacks} types={types} />}
        {tab === "types" && <FeedbackTypes types={types} feedbacks={directorFeedbacks} onChange={setTypes} />}
      </div>
    </div>
  );
}
