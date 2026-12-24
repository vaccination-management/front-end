import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, primaryLinkClass } from "@/components/dashboard/page-header";
import { EpidemicList } from "@/components/epidemics/epidemic-list";
import { Icon } from "@/components/icon";
import { dateParam, getPage, idParam, pageInfo, param } from "@/lib/api/paging";
import { getVaccines } from "@/lib/api/staff-care";
import { requireStaff } from "@/lib/auth/session";
import type { EpidemicFilters } from "@/lib/list-filters";
import type { ThongTinDichBenhResponse } from "@/lib/types";

export const metadata: Metadata = {
  title: "Thông tin dịch bệnh",
};

export default async function EpidemicsPage({ searchParams }: PageProps<"/epidemics">) {
  const account = await requireStaff();
  const canManage = ["ADMIN", "NV_Y_TE"].includes(account.tenVaiTro);
  const params = await searchParams;
  const filters: EpidemicFilters = {
    keyword: param(params, "keyword"),
    diaChi: param(params, "diaChi"),
    maVacXinPhong: idParam(params, "maVacXinPhong"),
    tuNgay: dateParam(params, "tuNgay"),
    denNgay: dateParam(params, "denNgay"),
  };
  const [page, vaccines] = await Promise.all([
    getPage<ThongTinDichBenhResponse>("/epidemics", params, filters),
    getVaccines(),
  ]);
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Thông tin dịch bệnh"
        description="Tình hình dịch bệnh theo khu vực và vắc xin phòng bệnh tại trung tâm, hiển thị công khai trên trang chủ."
        actions={
          canManage && (
            <Link href="/epidemics/new" className={primaryLinkClass}>
              <Icon name="plus" className="size-4" />
              Thêm thông tin dịch bệnh
            </Link>
          )
        }
      />
      <EpidemicList
        epidemics={page.content}
        info={pageInfo(page, params)}
        filters={filters}
        vaccines={vaccines}
        canManage={canManage}
      />
    </div>
  );
}
