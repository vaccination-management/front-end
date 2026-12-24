import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmployeeEditForm } from "@/components/employees/employee-edit-form";
import { getEmployee } from "@/lib/api/staff-people";

export const metadata: Metadata = {
  title: "Sửa hồ sơ nhân viên",
};

export default async function EditEmployeePage({ params }: PageProps<"/employees/[id]/edit">) {
  const { id } = await params;
  const employee = await getEmployee(id);
  if (!employee) notFound();
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Sửa hồ sơ nhân viên"
        description={`${employee.hoTen} · NV-${employee.maNhanVien}`}
        backHref={`/employees/${employee.maNhanVien}`}
        backLabel="Quay lại chi tiết nhân viên"
      />
      <EmployeeEditForm employee={employee} />
    </div>
  );
}
