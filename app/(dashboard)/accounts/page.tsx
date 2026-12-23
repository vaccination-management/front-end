import type { Metadata } from "next";
import { AccountsWorkspace } from "@/components/accounts/accounts-workspace";
import { PageHeader } from "@/components/dashboard/page-header";
import { mockAccounts, mockRoleItems } from "@/lib/accounts";

export const metadata: Metadata = {
  title: "Tài khoản & phân quyền",
};

export default function AccountsPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Tài khoản & phân quyền"
        description="Khóa, mở khóa và đổi vai trò tài khoản đăng nhập; quản lý danh sách vai trò. Tạo tài khoản ở mục Nhân viên hoặc Khách hàng."
      />
      <AccountsWorkspace accounts={mockAccounts} roles={mockRoleItems} />
    </div>
  );
}
