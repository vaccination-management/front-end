import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TransactionReceipt } from "@/components/customer-transactions/transaction-receipt";
import { getCustomerTransaction } from "@/lib/api/staff-finance";

export const metadata: Metadata = {
  title: "Biên lai giao dịch",
};

export default async function CustomerTransactionPage({ params }: PageProps<"/customer-transactions/[id]">) {
  const { id } = await params;
  const transaction = await getCustomerTransaction(id);
  if (!transaction) notFound();
  return <TransactionReceipt transaction={transaction} />;
}
