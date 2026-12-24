"use client";

import Link from "next/link";
import { Icon } from "@/components/icon";
import { compactFieldClass, FieldRow, ResetFiltersButton, SelectField, TextField } from "@/components/ui/form-field";
import type { ThacMacTuVanResponse } from "@/lib/consultations";
import { formatDateTime } from "@/lib/format";
import type { PageInfo } from "@/lib/api/paging";
import { Pagination } from "@/components/ui/pagination";
import { emptyConsultationFilters, type ConsultationFilters } from "@/lib/list-filters";
import { useUrlFilters } from "@/lib/use-url-filters";

type AnswerFilter = ConsultationFilters["daTraLoi"];

const answerTabs: { value: AnswerFilter; label: string }[] = [
  { value: "", label: "Tất cả" },
  { value: "chua", label: "Chưa trả lời" },
  { value: "da", label: "Đã trả lời" },
];

export function AnswerBadge({ question }: { question: ThacMacTuVanResponse }) {
  return question.noiDungTraLoi ? (
    <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
      Đã trả lời
    </span>
  ) : (
    <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20">
      Chưa trả lời
    </span>
  );
}

interface ConsultationListProps {
  questions: ThacMacTuVanResponse[];
  info: PageInfo;
  counts: Record<"ALL" | "chua" | "da", number>;
  filters: ConsultationFilters;
}

export function ConsultationList({ questions, info, counts, filters: initial }: ConsultationListProps) {
  const { filters, setFilter, reset, isDefault, pending } = useUrlFilters(initial, emptyConsultationFilters, ["keyword"]);

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <FieldRow>
          <div className="w-full sm:min-w-64 sm:flex-1">
            <TextField
              id="tv-tu-khoa"
              label="Tìm câu hỏi"
              icon="search"
              placeholder="Nội dung, email hoặc họ tên người hỏi"
              value={filters.keyword}
              onChange={(e) => setFilter("keyword", e.target.value)}
            />
          </div>
          <div className="w-full sm:w-56">
            <SelectField
              id="tv-faq"
              label="Câu hỏi thường gặp"
              placeholder="Tất cả"
              options={[
                { value: "co", label: "Đang hiển thị trên FAQ" },
                { value: "khong", label: "Không thuộc FAQ" },
              ]}
              value={filters.faq}
              onChange={(e) => setFilter("faq", e.target.value as ConsultationFilters["faq"])}
            />
          </div>
          <div className={compactFieldClass}>
            <TextField
              id="tv-tu-ngay"
              label="Hỏi từ ngày"
              type="date"
              max={filters.denNgay || undefined}
              value={filters.tuNgay}
              onChange={(e) => setFilter("tuNgay", e.target.value)}
            />
          </div>
          <div className={compactFieldClass}>
            <TextField
              id="tv-den-ngay"
              label="Đến ngày"
              type="date"
              min={filters.tuNgay || undefined}
              value={filters.denNgay}
              onChange={(e) => setFilter("denNgay", e.target.value)}
            />
          </div>
        </FieldRow>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc theo trạng thái trả lời">
            {answerTabs.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setFilter("daTraLoi", t.value)}
                aria-pressed={filters.daTraLoi === t.value}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition ${
                  filters.daTraLoi === t.value
                    ? "bg-teal-700 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {t.label} <span className="tabular-nums opacity-80">{counts[t.value || "ALL"]}</span>
              </button>
            ))}
          </div>
          <ResetFiltersButton onClick={reset} disabled={isDefault} />
        </div>
      </section>

      <section
        className={`overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-opacity ${pending ? "opacity-60" : ""}`}
      >
        <ul className="divide-y divide-slate-100">
          {questions.map((q) => (
            <li key={q.maCauHoi}>
              <Link
                href={`/consultations/${q.maCauHoi}`}
                className="flex flex-col gap-3 px-5 py-4 transition hover:bg-slate-50/70 sm:flex-row sm:items-start"
              >
                <div
                  className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                    q.noiDungTraLoi ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                  }`}
                >
                  <Icon name="message" className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <AnswerBadge question={q} />
                    {q.laCauHoiThuongGap && (
                      <span className="inline-flex rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-medium text-violet-700 ring-1 ring-inset ring-violet-600/20">
                        FAQ
                      </span>
                    )}
                    <span className="text-xs text-slate-500">
                      #{q.maCauHoi} · {q.tenNguoiDung ?? "Khách vãng lai"} · {q.email}
                    </span>
                  </div>
                  <p className="mt-1.5 line-clamp-2 font-medium text-slate-900">{q.noiDungCauHoi}</p>
                  {q.noiDungTraLoi && (
                    <p className="mt-1 line-clamp-1 text-sm text-slate-500">
                      <span className="font-medium text-slate-600">{q.tenNhanVien ?? "Trung tâm"}:</span>{" "}
                      {q.noiDungTraLoi}
                    </p>
                  )}
                </div>
                <div className="shrink-0 text-xs tabular-nums text-slate-500 sm:text-right">
                  <p>Hỏi {formatDateTime(q.ngayTao)}</p>
                  {q.thoiGianTraLoi && <p className="mt-0.5">Trả lời {formatDateTime(q.thoiGianTraLoi)}</p>}
                </div>
              </Link>
            </li>
          ))}
        </ul>
        {questions.length === 0 && (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Icon name="message" className="size-6" />
            </div>
            <p className="mt-3 font-medium text-slate-900">Không có câu hỏi phù hợp</p>
            <p className="mt-1 text-sm text-slate-500">Thử đổi trạng thái hoặc từ khóa.</p>
          </div>
        )}
      {info.totalElements > 0 && <Pagination info={info} label="câu hỏi" />}
      </section>
    </div>
  );
}
