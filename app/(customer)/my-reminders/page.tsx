import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { NextDosesCard } from "@/components/profile/health-cards";
import { formatDateTime } from "@/lib/format";
import { getMyNextDoses, getMyReminders } from "@/lib/api/customer";
import { SEND_STATUS } from "@/lib/reminders";
import { requireCustomer } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Nhắc lịch tiêm của tôi",
};

export default async function MyRemindersPage() {
  const account = await requireCustomer();
  const [reminders, doses] = await Promise.all([getMyReminders(), getMyNextDoses()]);
  const upcoming = reminders.filter((r) => r.trangThaiGui === "CHO_GUI");
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link href="/" className="hover:text-teal-700">
          Trang chủ
        </Link>
        <Icon name="chevronRight" className="size-4" />
        <Link href="/profile" className="hover:text-teal-700">
          Hồ sơ cá nhân
        </Link>
        <Icon name="chevronRight" className="size-4" />
        <span className="font-medium text-slate-900">Nhắc lịch tiêm</span>
      </nav>
      <div className="mt-3 mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Nhắc lịch tiêm của tôi</h1>
        <p className="mt-1 text-sm text-slate-500">
          Trung tâm tự gửi email nhắc trước 3 ngày cho mỗi mũi tiêm dự kiến
          {account.email ? ` tới ${account.email}` : ""}.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-4 lg:col-span-2">
          {upcoming.length > 0 && (
            <div className="flex items-start gap-3 rounded-2xl border border-teal-100 bg-teal-50 px-5 py-4 text-sm text-teal-900">
              <Icon name="bell" className="mt-0.5 size-5 shrink-0" />
              <p>
                Email nhắc lịch tiếp theo sẽ được gửi lúc{" "}
                <strong className="tabular-nums">{formatDateTime(upcoming[upcoming.length - 1].thoiGianGui)}</strong>.
              </p>
            </div>
          )}

          {reminders.length === 0 ? (
            <section className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-5 py-14 text-center shadow-sm">
              <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <Icon name="bell" className="size-6" />
              </div>
              <p className="mt-3 font-medium text-slate-900">Chưa có nhắc lịch nào</p>
              <p className="mt-1 text-sm text-slate-500">Nhắc lịch được tạo khi bạn có mũi tiêm dự kiến.</p>
            </section>
          ) : (
            <ul className="space-y-4">
              {reminders.map((r) => {
                const status = SEND_STATUS[r.trangThaiGui];
                return (
                  <li key={r.maNhacLich} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex size-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                          <Icon name={r.trangThaiGui === "DA_GUI" ? "mail" : "clock"} className="size-5" />
                        </div>
                        <div>
                          <p className="font-semibold tabular-nums text-slate-900">
                            {r.trangThaiGui === "DA_GUI" && r.thoiGianDaGui
                              ? `Đã gửi ${formatDateTime(r.thoiGianDaGui)}`
                              : `Gửi lúc ${formatDateTime(r.thoiGianGui)}`}
                          </p>
                          <p className="text-xs text-slate-500">
                            {r.email ?? "Chưa có email nhận"} · {r.tuDong ? "nhắc tự động" : "do trung tâm tạo"}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${status.className}`}
                      >
                        {status.label}
                      </span>
                    </div>
                    {r.ghiChu && (
                      <p className="mt-3 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-700">
                        <span className="font-medium text-slate-900">Lời nhắn từ trung tâm: </span>
                        {r.ghiChu}
                      </p>
                    )}
                    {r.trangThaiGui === "THAT_BAI" && (
                      <p className="mt-3 text-sm text-rose-700">
                        Không gửi được email. Vui lòng cập nhật email trong hồ sơ hoặc liên hệ trung tâm.
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="min-w-0">
          <NextDosesCard doses={doses} showReminderLink={false} />
        </div>
      </div>
    </div>
  );
}
