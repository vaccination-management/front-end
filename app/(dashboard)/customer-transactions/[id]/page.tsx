import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TransactionReceipt } from "@/components/customer-transactions/transaction-receipt";
import { customerTransactionParams, findCustomerTransaction } from "@/lib/customer-transactions";
import { mockCustomers } from "@/lib/customers";

export const metadata: Metadata = {
  title: "Biên lai giao dịch",
};

export function generateStaticParams() {
  return customerTransactionParams();
}

export default async function CustomerTransactionPage({ params }: PageProps<"/customer-transactions/[id]">) {
  const { id } = await params;
  const transaction = findCustomerTransaction(id);
  if (!transaction) notFound();
  const customer = mockCustomers.find((c) => c.maNguoiDung === transaction.maNguoiDung) ?? null;
  return <TransactionReceipt transaction={transaction} customer={customer} />;
}
