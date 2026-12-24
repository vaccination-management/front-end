import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, primaryLinkClass } from "@/components/dashboard/page-header";
import { Icon } from "@/components/icon";
import { ReminderList } from "@/components/reminders/reminder-list";
import { Card } from "@/components/ui/card";
import { getCustomers, getReminders } from "@/lib/api/staff-care";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Nhắc lịch tiêm",
};

export default async function RemindersPage() {
  const account = await requireStaff();
  const canManage = ["ADMIN", "NV_HO_TRO", "NV_Y_TE"].includes(account.tenVaiTro);
  const [reminders, customers] = canManage ? await Promise.all([getReminders(), getCustomers()]) : [[], []];
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Nhắc lịch tiêm"
        description="Email nhắc khách hàng các mũi tiêm sắp tới. Hệ thống tự tạo nhắc lịch trước 3 ngày và gửi 15 phút một lần."
        actions={
          canManage && (
            <Link href="/reminders/new" className={primaryLinkClass}>
              <Icon name="plus" className="size-4" />
              Tạo nhắc lịch
            </Link>
          )
        }
      />
      {canManage ? (
        <ReminderList reminders={reminders} customers={customers} />
      ) : (
        <Card title="Không có quyền truy cập">
          <p className="px-5 py-8 text-center text-sm text-slate-500">
            Chỉ quản trị viên, nhân viên hỗ trợ khách hàng và nhân viên y tế được quản lý nhắc lịch tiêm.
          </p>
        </Card>
      )}
    </div>
  );
}
