import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReminderDetail } from "@/components/reminders/reminder-detail";
import { mockCustomers } from "@/lib/customers";
import { findReminder, plannedDosesOf, reminderParams } from "@/lib/reminders";

export const metadata: Metadata = {
  title: "Chi tiết nhắc lịch",
};

export function generateStaticParams() {
  return reminderParams();
}

export default async function ReminderDetailPage({ params }: PageProps<"/reminders/[id]">) {
  const { id } = await params;
  const reminder = findReminder(id);
  if (!reminder) notFound();
  const customer = mockCustomers.find((c) => c.maNguoiDung === reminder.maNguoiDung) ?? null;
  return <ReminderDetail reminder={reminder} customer={customer} doses={plannedDosesOf(reminder.maNguoiDung)} />;
}
