import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CustomerDetail } from "@/components/customers/customer-detail";
import { mockCustomers } from "@/lib/customers";
import { mockMedicalRecords, mockRecordHistories } from "@/lib/mock-medical";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Chi tiết khách hàng",
};

export function generateStaticParams() {
  return mockCustomers.map((c) => ({ id: String(c.maNguoiDung) }));
}

export default async function CustomerDetailPage({ params }: PageProps<"/customers/[id]">) {
  const account = await requireStaff();
  const { id } = await params;
  const customer = mockCustomers.find((c) => String(c.maNguoiDung) === id);
  if (!customer) notFound();
  const record = mockMedicalRecords.find((r) => r.maNguoiDung === customer.maNguoiDung) ?? null;
  const shotCount = record ? (mockRecordHistories[record.maHoSo] ?? []).filter((h) => h.loaiBanGhi === "TIEM").length : 0;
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
