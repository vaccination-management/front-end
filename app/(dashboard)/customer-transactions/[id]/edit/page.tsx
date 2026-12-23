import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TransactionForm } from "@/components/customer-transactions/transaction-form";
import { PageHeader } from "@/components/dashboard/page-header";
import {
  customerTransactionParams,
  findCustomerTransaction,
  mockCustomerTransactions,
} from "@/lib/customer-transactions";
import { mockCustomers } from "@/lib/customers";
import { mockVaccines } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Sửa giao dịch",
};

export function generateStaticParams() {
  return customerTransactionParams();
}

export default async function EditCustomerTransactionPage({ params }: PageProps<"/customer-transactions/[id]/edit">) {
  const { id } = await params;
  const transaction = findCustomerTransaction(id);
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
        transactions={mockCustomerTransactions}
        customers={mockCustomers}
        vaccines={mockVaccines}
      />
    </div>
  );
}
