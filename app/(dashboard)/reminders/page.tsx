import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, primaryLinkClass } from "@/components/dashboard/page-header";
import { Icon } from "@/components/icon";
import { ReminderList } from "@/components/reminders/reminder-list";
import { Card } from "@/components/ui/card";
import { countBy, dateParam, getPage, oneOf, pageInfo, param } from "@/lib/api/paging";
import { getCustomers } from "@/lib/api/staff-care";
import { requireStaff } from "@/lib/auth/session";
import { REMINDER_SOURCES, REMINDER_STATUSES, type ReminderFilters } from "@/lib/list-filters";
import type { NhacLichTiemResponse } from "@/lib/reminders";

export const metadata: Metadata = {
  title: "Nhắc lịch tiêm",
};

async function ReminderSection({ params }: { params: Record<string, string | string[] | undefined> }) {
  const filters: ReminderFilters = {
    keyword: param(params, "keyword"),
    trangThaiGui: oneOf(params, "trangThaiGui", REMINDER_STATUSES),
    nguon: oneOf(params, "nguon", REMINDER_SOURCES),
    tuNgay: dateParam(params, "tuNgay"),
    denNgay: dateParam(params, "denNgay"),
  };
  const { nguon, ...rest } = filters;
  const query = { ...rest, tuDong: nguon === "tu-dong" ? "true" : nguon === "nhan-vien" ? "false" : "" };
  const [page, counts, customers] = await Promise.all([
    getPage<NhacLichTiemResponse>("/reminders", params, query),
    countBy("/reminders", query, "trangThaiGui", REMINDER_STATUSES),
    getCustomers(),
  ]);
  return (
    <ReminderList
      reminders={page.content}
      info={pageInfo(page, params)}
      counts={counts}
      filters={filters}
      customers={customers}
    />
  );
}

export default async function RemindersPage({ searchParams }: PageProps<"/reminders">) {
  const account = await requireStaff();
  const canManage = ["ADMIN", "NV_HO_TRO", "NV_Y_TE"].includes(account.tenVaiTro);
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
        <ReminderSection params={await searchParams} />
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
