import type { Metadata } from "next";
import { EmployeeForm } from "@/components/employees/employee-form";
import { PageHeader } from "@/components/dashboard/page-header";
import { getStaffRoles } from "@/lib/api/staff-people";

export const metadata: Metadata = {
  title: "Tạo tài khoản nhân viên",
};

export default async function NewEmployeePage() {
  const staffRoles = await getStaffRoles();
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Tạo tài khoản nhân viên"
        description="Tạo hồ sơ nhân viên kèm tài khoản đăng nhập và phân quyền. Mật khẩu tạm thời do quản trị viên đặt."
        backHref="/employees"
        backLabel="Quay lại danh sách nhân viên"
      />
      <EmployeeForm roles={staffRoles} />
    </div>
  );
}
