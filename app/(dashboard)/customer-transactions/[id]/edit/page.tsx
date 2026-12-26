import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TransactionForm } from "@/components/customer-transactions/transaction-form";
import { PageHeader } from "@/components/dashboard/page-header";
import { getCustomerTransaction, getPayingCustomers, getVaccines } from "@/lib/api/staff-finance";

export const metadata: Metadata = {
  title: "Sửa giao dịch",
};

export default async function EditCustomerTransactionPage({ params }: PageProps<"/customer-transactions/[id]/edit">) {
  const { id } = await params;
  const [transaction, customers, vaccines] = await Promise.all([
    getCustomerTransaction(id),
    getPayingCustomers(),
    getVaccines(),
  ]);
  if (!transaction) notFound();
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Sửa giao dịch"
        description={`${transaction.maHoaDon} · ${transaction.tenNguoiDung}`}
        backHref={`/customer-transactions/${transaction.maGiaoDich}`}
        backLabel="Quay lại biên lai"
      />
      <TransactionForm
        transaction={transaction}
        customers={customers}
        vaccines={vaccines}
      />
    </div>
  );
}
