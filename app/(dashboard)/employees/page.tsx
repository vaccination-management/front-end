import type { Metadata } from "next";
import Link from "next/link";
import { EmployeeList } from "@/components/employees/employee-list";
import { PageHeader, primaryLinkClass } from "@/components/dashboard/page-header";
import { Icon } from "@/components/icon";
import { getEmployees, getStaffRoles } from "@/lib/api/staff-people";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Nhân viên",
};

export default async function EmployeesPage() {
  const account = await requireStaff();
  const [employees, staffRoles] = await Promise.all([getEmployees(), getStaffRoles()]);
  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="Nhân viên"
        description="Quản lý hồ sơ nhân viên và tài khoản đăng nhập theo vai trò."
        actions={
          <Link href="/employees/new" className={primaryLinkClass}>
            <Icon name="plus" className="size-4" />
            Tạo tài khoản nhân viên
          </Link>
        }
      />
      <EmployeeList employees={employees} roles={staffRoles} currentEmployeeId={account.maNhanVien} />
    </div>
  );
}
