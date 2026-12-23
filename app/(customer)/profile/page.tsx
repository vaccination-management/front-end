import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { ChangePasswordCard } from "@/components/profile/change-password-card";
import { MedicalRecordCard, NextDosesCard } from "@/components/profile/health-cards";
import { ProfileOverview } from "@/components/profile/profile-overview";
import { getMyHistories, getMyMedicalRecord, getMyNextDoses } from "@/lib/api/customer";
import { requireCustomer } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Hồ sơ cá nhân",
};

export default async function CustomerProfilePage() {
  const account = await requireCustomer();
  const [doses, record] = await Promise.all([getMyNextDoses(), getMyMedicalRecord()]);
  const histories = await getMyHistories(record);
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link href="/" className="hover:text-teal-700">
          Trang chủ
        </Link>
        <Icon name="chevronRight" className="size-4" />
        <span className="font-medium text-slate-900">Hồ sơ cá nhân</span>
      </nav>
      <div className="mt-3 mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Hồ sơ cá nhân</h1>
        <p className="mt-1 text-sm text-slate-500">
          Quản lý thông tin cá nhân, bảo mật tài khoản và theo dõi lịch tiêm của bạn.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <ProfileOverview account={account} editable />
          <ChangePasswordCard />
        </div>
        <div className="min-w-0 space-y-6">
          <NextDosesCard doses={doses} />
          <MedicalRecordCard record={record} histories={histories} />
          <Link
            href="/my-transactions"
            className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm transition hover:border-teal-300 hover:bg-teal-50/40"
          >
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Icon name="receipt" className="size-5" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-slate-900">Giao dịch & biên lai</p>
              <p className="text-xs text-slate-500">Xem lại các khoản đã thanh toán và in biên lai</p>
            </div>
            <Icon name="chevronRight" className="ml-auto size-4 text-slate-400" />
          </Link>
        </div>
      </div>
    </div>
  );
}
