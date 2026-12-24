import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { SupplierTransactionForm } from "@/components/supplier-transactions/supplier-transaction-form";
import { getSuppliers, getSupplierTransaction, getVaccines } from "@/lib/api/staff-inventory";

export const metadata: Metadata = {
  title: "Sửa giao dịch nhà cung cấp",
};

export default async function EditSupplierTransactionPage({ params }: PageProps<"/supplier-transactions/[id]/edit">) {
  const { id } = await params;
  const [transaction, suppliers, vaccines] = await Promise.all([
    getSupplierTransaction(id),
    getSuppliers(),
    getVaccines(),
  ]);
  if (!transaction) notFound();
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Sửa giao dịch nhà cung cấp"
        description={`${transaction.maHoaDon} · ${transaction.tenNhaCungCap}`}
        backHref="/supplier-transactions"
        backLabel="Quay lại danh sách giao dịch"
      />
      <SupplierTransactionForm
        transaction={transaction}
        suppliers={suppliers}
        vaccines={vaccines}
        backHref="/supplier-transactions"
      />
    </div>
  );
}
