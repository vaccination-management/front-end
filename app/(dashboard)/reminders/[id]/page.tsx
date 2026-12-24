import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReminderDetail } from "@/components/reminders/reminder-detail";
import { getCustomer, getPlannedDoses, getReminder } from "@/lib/api/staff-care";

export const metadata: Metadata = {
  title: "Chi tiết nhắc lịch",
};

export default async function ReminderDetailPage({ params }: PageProps<"/reminders/[id]">) {
  const { id } = await params;
  const reminder = await getReminder(id);
  if (!reminder) notFound();
  const [customer, doses] = await Promise.all([getCustomer(reminder.maNguoiDung), getPlannedDoses(reminder.maNguoiDung)]);
  return <ReminderDetail reminder={reminder} customer={customer} doses={doses} />;
}
