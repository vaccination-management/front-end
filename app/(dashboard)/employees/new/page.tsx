import type { Metadata } from "next";
import { EmployeeForm } from "@/components/employees/employee-form";
import { PageHeader } from "@/components/dashboard/page-header";
import { mockRoles } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Tạo tài khoản nhân viên",
};

export default function NewEmployeePage() {
  const staffRoles = mockRoles.filter((r) => r.tenVaiTro !== "NGUOI_DUNG");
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
