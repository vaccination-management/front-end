import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, primaryLinkClass } from "@/components/dashboard/page-header";
import { Icon } from "@/components/icon";
import { StaffVaccineTable } from "@/components/vaccines/staff-vaccine-table";
import { getVaccines } from "@/lib/api/staff-inventory";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Danh mục vắc xin",
};

export default async function StaffVaccinesPage() {
  const account = await requireStaff();
  const role = account.tenVaiTro;
  const canEdit = ["ADMIN", "NV_TAI_CHINH", "NV_KHO"].includes(role);
  const canDelete = ["ADMIN", "NV_TAI_CHINH"].includes(role);
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Danh mục vắc xin"
        description="Thông tin vắc xin, giá bán và tồn kho còn hạn. Tồn kho chi tiết theo lô xem tại Kho & lô vắc xin."
        actions={
          canEdit && (
            <Link href="/dashboard/vaccines/new" className={primaryLinkClass}>
              <Icon name="plus" className="size-4" />
              Thêm vắc xin
            </Link>
          )
        }
      />
      <StaffVaccineTable vaccines={await getVaccines()} canEdit={canEdit} canDelete={canDelete} />
    </div>
  );
}
