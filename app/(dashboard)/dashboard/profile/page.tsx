import type { Metadata } from "next";
import Link from "next/link";
import { getNavGroupsForRole } from "@/components/dashboard/nav-items";
import { Icon } from "@/components/icon";
import { ChangePasswordCard } from "@/components/profile/change-password-card";
import { ProfileOverview } from "@/components/profile/profile-overview";
import { Card } from "@/components/ui/card";
import { ROLE_LABELS } from "@/lib/format";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Hồ sơ cá nhân",
};

export default async function StaffProfilePage() {
  const account = await requireStaff();
  const modules = getNavGroupsForRole(account.tenVaiTro)
    .flatMap((group) => group.items)
    .filter((item) => item.href !== "/dashboard");

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Hồ sơ cá nhân</h1>
        <p className="mt-1 text-sm text-slate-500">Thông tin tài khoản nhân viên và bảo mật đăng nhập.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <ProfileOverview account={account} editable={false} />
          <ChangePasswordCard />
        </div>
        <Card title="Quyền truy cập" description={`Các chức năng dành cho ${ROLE_LABELS[account.tenVaiTro].toLowerCase()}`}>
          <ul className="divide-y divide-slate-100">
            {modules.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex items-center gap-3 px-5 py-3 text-sm text-slate-700 transition hover:bg-slate-50"
                >
                  <span className="flex size-8 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                    <Icon name={item.icon} className="size-4" />
                  </span>
                  <span className="flex-1">{item.label}</span>
                  <Icon name="chevronRight" className="size-4 text-slate-400" />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
