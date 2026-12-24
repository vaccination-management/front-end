import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { FeedbackWorkspace, type FeedbackTabData } from "@/components/feedback/feedback-workspace";
import { countBy, dateParam, getPage, idParam, oneOf, pageInfo, param, type SearchParams } from "@/lib/api/paging";
import { apiGet, apiGetAll } from "@/lib/api/server";
import { getFeedbackTypes, getVaccines } from "@/lib/api/staff-care";
import { requireStaff } from "@/lib/auth/session";
import type { LoaiPhanHoiResponse, PhanHoiCapCaoResponse, PhanHoiSauTiemResponse } from "@/lib/feedback";
import { FEEDBACK_TABS, LOT_WINDOW_DAYS, type DirectorFeedbackFilters, type PostFeedbackFilters } from "@/lib/list-filters";
import type { PageResponse } from "@/lib/types";
import { isoDateFromToday } from "@/lib/validation";

export const metadata: Metadata = {
  title: "Phản hồi",
};

const total = (path: string) =>
  apiGet<PageResponse<unknown>>(path, { page: 0, size: 1 }).then((p) => p.totalElements);

async function loadPost(params: SearchParams): Promise<FeedbackTabData> {
  const filters: PostFeedbackFilters = {
    keyword: param(params, "keyword"),
    maVacXin: idParam(params, "maVacXin"),
    maLoKho: idParam(params, "maLoKho"),
    tuNgay: dateParam(params, "tuNgay"),
    denNgay: dateParam(params, "denNgay"),
  };
  const [page, recent, vaccines] = await Promise.all([
    getPage<PhanHoiSauTiemResponse>("/post-vaccination-feedbacks", params, filters),
    apiGetAll<PhanHoiSauTiemResponse>("/post-vaccination-feedbacks", { tuNgay: isoDateFromToday(-LOT_WINDOW_DAYS) }),
    getVaccines(),
  ]);
  return { tab: "post", feedbacks: page.content, recent, info: pageInfo(page, params), filters, vaccines };
}

async function loadDirector(params: SearchParams): Promise<FeedbackTabData> {
  const filters: DirectorFeedbackFilters = {
    tab: "director",
    keyword: param(params, "keyword"),
    maLoaiPhanHoi: idParam(params, "maLoaiPhanHoi"),
    tuNgay: dateParam(params, "tuNgay"),
    denNgay: dateParam(params, "denNgay"),
  };
  const page = await getPage<PhanHoiCapCaoResponse>("/feedbacks", params, filters);
  return { tab: "director", feedbacks: page.content, info: pageInfo(page, params), filters };
}

async function loadTypes(types: LoaiPhanHoiResponse[]): Promise<FeedbackTabData> {
  const ids = types.map((t) => String(t.maLoaiPhanHoi));
  const usage = await countBy("/feedbacks", {}, "maLoaiPhanHoi", ids);
  return { tab: "types", usageByType: Object.fromEntries(types.map((t) => [t.maLoaiPhanHoi, usage[String(t.maLoaiPhanHoi)]])) };
}

export default async function FeedbackPage({ searchParams }: PageProps<"/feedback">) {
  const account = await requireStaff();
  const isAdmin = account.tenVaiTro === "ADMIN";
  const params = await searchParams;
  const tab = (isAdmin && oneOf(params, "tab", FEEDBACK_TABS)) || "post";
  const types = await getFeedbackTypes();
  const [data, postTotal, directorTotal] = await Promise.all([
    tab === "director" ? loadDirector(params) : tab === "types" ? loadTypes(types) : loadPost(params),
    total("/post-vaccination-feedbacks"),
    isAdmin ? total("/feedbacks") : Promise.resolve(0),
  ]);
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
        data={data}
        totals={{ post: postTotal, director: directorTotal }}
        types={types}
        canViewDirector={isAdmin}
      />
    </div>
  );
}
