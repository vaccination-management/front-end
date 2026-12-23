import type { Metadata } from "next";
import { TransactionForm } from "@/components/customer-transactions/transaction-form";
import { PageHeader } from "@/components/dashboard/page-header";
import { mockCustomerTransactions } from "@/lib/customer-transactions";
import { mockCustomers } from "@/lib/customers";
import { mockVaccines } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Thu tiền",
};

export default function NewCustomerTransactionPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Thu tiền"
        description="Ghi nhận khoản thanh toán vắc xin của khách hàng."
        backHref="/customer-transactions"
        backLabel="Quay lại danh sách giao dịch"
      />
      <TransactionForm
        transaction={null}
        transactions={mockCustomerTransactions}
        customers={mockCustomers}
        vaccines={mockVaccines}
      />
    </div>
  );
}
