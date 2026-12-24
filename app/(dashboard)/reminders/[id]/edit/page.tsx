import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { ReminderForm } from "@/components/reminders/reminder-form";
import { Card } from "@/components/ui/card";
import { getCustomers, getPlannedDoses, getReminder } from "@/lib/api/staff-care";
import { REMINDER_MESSAGES } from "@/lib/reminders";

export const metadata: Metadata = {
  title: "Sửa nhắc lịch",
};

export default async function EditReminderPage({ params }: PageProps<"/reminders/[id]/edit">) {
  const { id } = await params;
  const reminder = await getReminder(id);
  if (!reminder) notFound();
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Sửa nhắc lịch"
        description={`NL-${reminder.maNhacLich} · ${reminder.tenNguoiDung}`}
        backHref={`/reminders/${reminder.maNhacLich}`}
        backLabel="Quay lại chi tiết nhắc lịch"
      />
      {reminder.trangThaiGui === "DA_GUI" ? (
        <Card title="Không thể sửa">
          <p className="px-5 py-8 text-center text-sm text-slate-500">{REMINDER_MESSAGES.sentCannotEdit}.</p>
        </Card>
      ) : (
        <ReminderForm
          reminder={reminder}
          customers={await getCustomers()}
          initialDoses={await getPlannedDoses(reminder.maNguoiDung)}
        />
      )}
    </div>
  );
}
