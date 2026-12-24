import type { Metadata } from "next";
import { AccountsWorkspace } from "@/components/accounts/accounts-workspace";
import { PageHeader } from "@/components/dashboard/page-header";
import type { AccountItem } from "@/lib/accounts";
import { countBy, getPage, oneOf, pageInfo, param } from "@/lib/api/paging";
import { getRoles } from "@/lib/api/staff-people";
import { requireStaff } from "@/lib/auth/session";
import { ACCOUNT_STATUSES, type AccountFilters } from "@/lib/list-filters";

export const metadata: Metadata = {
  title: "Tài khoản & phân quyền",
};

export default async function AccountsPage({ searchParams }: PageProps<"/accounts">) {
  const account = await requireStaff();
  const params = await searchParams;
  const roles = await getRoles();
  const filters: AccountFilters = {
    keyword: param(params, "keyword"),
    vaiTro: oneOf(
      params,
      "vaiTro",
      roles.map((r) => r.tenVaiTro),
    ),
    trangThai: oneOf(params, "trangThai", ACCOUNT_STATUSES),
  };
  const [page, counts, usage] = await Promise.all([
    getPage<AccountItem>("/accounts", params, filters),
    countBy("/accounts", filters, "trangThai", ACCOUNT_STATUSES),
    countBy(
      "/accounts",
      {},
      "vaiTro",
      roles.map((r) => r.tenVaiTro),
    ),
  ]);
  const usageByRole = Object.fromEntries(roles.map((r) => [r.maVaiTro, usage[r.tenVaiTro] ?? 0]));
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Tài khoản & phân quyền"
        description="Khóa, mở khóa và đổi vai trò tài khoản đăng nhập; quản lý danh sách vai trò. Tạo tài khoản ở mục Nhân viên hoặc Khách hàng."
      />
      <AccountsWorkspace
        accounts={page.content}
        info={pageInfo(page, params)}
        counts={counts}
        filters={filters}
        totalAccounts={usage.ALL}
        usageByRole={usageByRole}
        roles={roles}
        currentAccountId={account.maTaiKhoan}
      />
    </div>
  );
}
