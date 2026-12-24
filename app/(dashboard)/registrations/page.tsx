import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, primaryLinkClass } from "@/components/dashboard/page-header";
import { Icon } from "@/components/icon";
import { RegistrationList } from "@/components/registrations/registration-list";
import { countBy, dateParam, getPage, idParam, oneOf, pageInfo, param } from "@/lib/api/paging";
import { getVaccines } from "@/lib/api/staff-schedules";
import { REGISTRATION_STATUSES, type RegistrationFilters } from "@/lib/list-filters";
import type { DangKyTiemResponse } from "@/lib/types";

export const metadata: Metadata = {
  title: "Đăng ký tiêm",
};

export default async function RegistrationsPage({ searchParams }: PageProps<"/registrations">) {
  const params = await searchParams;
  const filters: RegistrationFilters = {
    keyword: param(params, "keyword"),
    trangThai: oneOf(params, "trangThai", REGISTRATION_STATUSES),
    maVacXin: idParam(params, "maVacXin"),
    tuNgay: dateParam(params, "tuNgay"),
    denNgay: dateParam(params, "denNgay"),
  };
  const [page, counts, vaccines] = await Promise.all([
    getPage<DangKyTiemResponse>("/registrations", params, filters),
    countBy("/registrations", filters, "trangThai", REGISTRATION_STATUSES),
    getVaccines(),
  ]);
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Đăng ký tiêm"
        description="Xác nhận, đổi lịch, hủy và ghi nhận mũi tiêm cho các đăng ký của khách hàng."
        actions={
          <Link href="/registrations/new" className={primaryLinkClass}>
            <Icon name="plus" className="size-4" />
            Đăng ký hộ khách
          </Link>
        }
      />
      <RegistrationList
        registrations={page.content}
        info={pageInfo(page, params)}
        counts={counts}
        filters={filters}
        vaccines={vaccines}
      />
    </div>
  );
}
