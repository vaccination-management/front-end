import type { Metadata } from "next";
import { AccountsWorkspace } from "@/components/accounts/accounts-workspace";
import { PageHeader } from "@/components/dashboard/page-header";
import { getAccounts, getRoles } from "@/lib/api/staff-people";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Tài khoản & phân quyền",
};

export default async function AccountsPage() {
  const account = await requireStaff();
  const [accounts, roles] = await Promise.all([getAccounts(), getRoles()]);
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Tài khoản & phân quyền"
        description="Khóa, mở khóa và đổi vai trò tài khoản đăng nhập; quản lý danh sách vai trò. Tạo tài khoản ở mục Nhân viên hoặc Khách hàng."
      />
      <AccountsWorkspace accounts={accounts} roles={roles} currentAccountId={account.maTaiKhoan} />
    </div>
  );
}
