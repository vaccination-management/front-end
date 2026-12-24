import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CustomerDetail } from "@/components/customers/customer-detail";
import { getCustomer, getCustomerRecordSummary } from "@/lib/api/staff-people";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Chi tiết khách hàng",
};

export default async function CustomerDetailPage({ params }: PageProps<"/customers/[id]">) {
  const account = await requireStaff();
  const { id } = await params;
  const customer = await getCustomer(id);
  if (!customer) notFound();
  const { record, shotCount } = await getCustomerRecordSummary(
    customer.maNguoiDung,
    ["ADMIN", "NV_Y_TE"].includes(account.tenVaiTro),
  );
  const role = account.tenVaiTro;
  return (
    <CustomerDetail
      customer={customer}
      record={record}
      shotCount={shotCount}
      canCreateAccount={role === "ADMIN" || role === "NV_HO_TRO"}
      canDelete={role === "ADMIN"}
    />
  );
}
