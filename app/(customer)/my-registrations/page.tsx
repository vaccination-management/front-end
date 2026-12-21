import type { Metadata } from "next";
import Link from "next/link";
import { primaryLinkClass } from "@/components/dashboard/page-header";
import { Icon } from "@/components/icon";
import { MyRegistrations } from "@/components/registrations/my-registrations";
import { mockCustomerDetail } from "@/lib/mock-data";
import { mockRegistrations } from "@/lib/registrations";

export const metadata: Metadata = {
  title: "Lịch hẹn tiêm của tôi",
};

export default function MyRegistrationsPage() {
  const mine = mockRegistrations.filter((r) => r.maNguoiDung === mockCustomerDetail.maNguoiDung);
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link href="/" className="hover:text-teal-700">
          Trang chủ
        </Link>
        <Icon name="chevronRight" className="size-4" />
        <span className="font-medium text-slate-900">Lịch hẹn tiêm</span>
      </nav>
      <div className="mt-3 mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Lịch hẹn tiêm của tôi</h1>
          <p className="mt-1 text-sm text-slate-500">
            Theo dõi đăng ký tiêm, đổi đợt tiêm hoặc hủy khi không thể đến.
          </p>
        </div>
        <Link href="/my-registrations/new" className={primaryLinkClass}>
          <Icon name="plus" className="size-4" />
          Đăng ký tiêm
        </Link>
      </div>
      <MyRegistrations registrations={mine} />
    </div>
  );
}
