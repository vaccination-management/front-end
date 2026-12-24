import type { Metadata } from "next";
import { ConsultationList } from "@/components/consultations/consultation-list";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card } from "@/components/ui/card";
import { countBy, dateParam, getPage, oneOf, pageInfo, param, type SearchParams } from "@/lib/api/paging";
import { apiGet } from "@/lib/api/server";
import { requireStaff } from "@/lib/auth/session";
import type { ThacMacTuVanResponse } from "@/lib/consultations";
import type { ConsultationFilters } from "@/lib/list-filters";
import type { PageResponse } from "@/lib/types";

export const metadata: Metadata = {
  title: "Tư vấn – Hỏi đáp",
};

const toBoolean = (value: string, yes: string) => (value ? String(value === yes) : "");

async function loadConsultations(params: SearchParams) {
  const filters: ConsultationFilters = {
    keyword: param(params, "keyword"),
    daTraLoi: oneOf(params, "daTraLoi", ["chua", "da"] as const),
    faq: oneOf(params, "faq", ["co", "khong"] as const),
    tuNgay: dateParam(params, "tuNgay"),
    denNgay: dateParam(params, "denNgay"),
  };
  const { daTraLoi, faq, ...rest } = filters;
  const query = { ...rest, daTraLoi: toBoolean(daTraLoi, "da"), laCauHoiThuongGap: toBoolean(faq, "co") };
  const [page, totals, unanswered] = await Promise.all([
    getPage<ThacMacTuVanResponse>("/consultations", params, query),
    countBy("/consultations", query, "daTraLoi", ["true", "false"] as const),
    apiGet<PageResponse<unknown>>("/consultations", { daTraLoi: false, page: 0, size: 1 }),
  ]);
  const counts = { ALL: totals.ALL, da: totals.true, chua: totals.false };
  return { filters, page, counts, unanswered: unanswered.totalElements };
}

export default async function ConsultationsPage({ searchParams }: PageProps<"/consultations">) {
  const account = await requireStaff();
  const canManage = ["ADMIN", "NV_HO_TRO", "NV_Y_TE"].includes(account.tenVaiTro);
  const params = await searchParams;
  const data = canManage ? await loadConsultations(params) : null;
  const unanswered = data?.unanswered ?? 0;
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Tư vấn – Hỏi đáp"
        description={`Câu hỏi khách hàng gửi từ trang chủ, trả lời qua email và chọn câu hay để đưa vào mục Hỏi đáp.${
          unanswered > 0 ? ` Còn ${unanswered} câu hỏi chưa trả lời.` : ""
        }`}
      />
      {data ? (
        <ConsultationList
          questions={data.page.content}
          info={pageInfo(data.page, params)}
          counts={data.counts}
          filters={data.filters}
        />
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
