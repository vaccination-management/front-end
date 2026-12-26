import type { Metadata } from "next";
import { TransactionForm } from "@/components/customer-transactions/transaction-form";
import { PageHeader } from "@/components/dashboard/page-header";
import { getPayingCustomers, getVaccines } from "@/lib/api/staff-finance";

export const metadata: Metadata = {
  title: "Thu tiền",
};

export default async function NewCustomerTransactionPage() {
  const [customers, vaccines] = await Promise.all([getPayingCustomers(), getVaccines()]);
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
        customers={customers}
        vaccines={vaccines}
      />
    </div>
  );
}
