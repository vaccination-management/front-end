import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/icon";
import { CustomerRegistrationForm } from "@/components/registrations/customer-registration-form";
import { mockCustomerDetail, mockVaccines } from "@/lib/mock-data";
import { mockRegistrations } from "@/lib/registrations";

export const metadata: Metadata = {
  title: "Đăng ký tiêm",
};

function FormFallback() {
  return (
    <div className="grid gap-6 lg:grid-cols-3" aria-hidden="true">
      <div className="h-80 animate-pulse rounded-2xl bg-slate-100 lg:col-span-2" />
      <div className="h-48 animate-pulse rounded-2xl bg-slate-100" />
    </div>
  );
}

export default function CustomerNewRegistrationPage() {
  const customerId = mockCustomerDetail.maNguoiDung ?? 0;
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/my-registrations"
        className="mb-3 inline-flex items-center gap-1.5 rounded-lg py-1 pr-2 text-sm font-medium text-slate-500 transition hover:text-teal-700"
      >
        <Icon name="chevronRight" className="size-4 rotate-180" />
        Quay lại lịch hẹn của tôi
      </Link>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Đăng ký tiêm</h1>
        <p className="mt-1 text-sm text-slate-500">
          Chọn vắc xin và đợt tiêm phù hợp. Trung tâm sẽ xác nhận đăng ký và gửi email cho bạn.
        </p>
      </div>
      <Suspense fallback={<FormFallback />}>
        <CustomerRegistrationForm
          selfCustomerId={customerId}
          vaccines={mockVaccines}
          existing={mockRegistrations.filter((r) => r.maNguoiDung === customerId)}
        />
      </Suspense>
    </div>
  );
}
