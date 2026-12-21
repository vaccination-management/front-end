import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { ChangePasswordCard } from "@/components/profile/change-password-card";
import { MedicalRecordCard, NextDosesCard } from "@/components/profile/health-cards";
import { ProfileOverview } from "@/components/profile/profile-overview";
import {
  mockCustomerDetail,
  mockMedicalRecord,
  mockNextDoses,
  mockVaccinationHistory,
} from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Hồ sơ cá nhân",
};

export default function CustomerProfilePage() {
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
          <ProfileOverview account={mockCustomerDetail} editable />
          <ChangePasswordCard />
        </div>
        <div className="min-w-0 space-y-6">
          <NextDosesCard doses={mockNextDoses} />
          <MedicalRecordCard record={mockMedicalRecord} histories={mockVaccinationHistory} />
        </div>
      </div>
    </div>
  );
}
