import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmployeeEditForm } from "@/components/employees/employee-edit-form";
import { mockEmployees } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Sửa hồ sơ nhân viên",
};

export function generateStaticParams() {
  return mockEmployees.map((e) => ({ id: String(e.maNhanVien) }));
}

export default async function EditEmployeePage({ params }: PageProps<"/employees/[id]/edit">) {
  const { id } = await params;
  const employee = mockEmployees.find((e) => String(e.maNhanVien) === id);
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
