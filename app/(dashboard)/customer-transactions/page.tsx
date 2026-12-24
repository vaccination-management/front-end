import type { Metadata } from "next";
import Link from "next/link";
import { TransactionList } from "@/components/customer-transactions/transaction-list";
import { PageHeader, primaryLinkClass } from "@/components/dashboard/page-header";
import { Icon } from "@/components/icon";
import { getCustomerTransactions, getVaccines } from "@/lib/api/staff-finance";

export const metadata: Metadata = {
  title: "Giao dịch khách hàng",
};

export default async function CustomerTransactionsPage() {
  const [transactions, vaccines] = await Promise.all([getCustomerTransactions(), getVaccines()]);
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Giao dịch khách hàng"
        description="Sổ thu tiền vắc xin của khách hàng tại quầy thu ngân, in biên lai cho từng hóa đơn."
        actions={
          <Link href="/customer-transactions/new" className={primaryLinkClass}>
            <Icon name="plus" className="size-4" />
            Thu tiền
          </Link>
        }
      />
      <TransactionList transactions={transactions} vaccines={vaccines} />
    </div>
  );
}
