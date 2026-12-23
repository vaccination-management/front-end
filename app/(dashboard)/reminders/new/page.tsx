import type { Metadata } from "next";
import { PageHeader } from "@/components/dashboard/page-header";
import { ReminderForm } from "@/components/reminders/reminder-form";
import { mockCustomers } from "@/lib/customers";

export const metadata: Metadata = {
  title: "Tạo nhắc lịch",
};

export default function NewReminderPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Tạo nhắc lịch"
        description="Hệ thống tự gửi email khi đến thời gian gửi."
        backHref="/reminders"
        backLabel="Quay lại danh sách nhắc lịch"
      />
      <ReminderForm reminder={null} customers={mockCustomers} />
    </div>
  );
}
