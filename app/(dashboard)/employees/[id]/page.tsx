import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmployeeDetail } from "@/components/employees/employee-detail";
import { getEmployee } from "@/lib/api/staff-people";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Chi tiết nhân viên",
};

export default async function EmployeeDetailPage({ params }: PageProps<"/employees/[id]">) {
  const account = await requireStaff();
  const { id } = await params;
  const employee = await getEmployee(id);
  if (!employee) notFound();
  return <EmployeeDetail employee={employee} isSelf={employee.maNhanVien === account.maNhanVien} />;
}
