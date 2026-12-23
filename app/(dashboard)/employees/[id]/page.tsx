import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmployeeDetail } from "@/components/employees/employee-detail";
import { mockEmployees } from "@/lib/mock-data";
import { requireStaff } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Chi tiết nhân viên",
};

export function generateStaticParams() {
  return mockEmployees.map((e) => ({ id: String(e.maNhanVien) }));
}

export default async function EmployeeDetailPage({ params }: PageProps<"/employees/[id]">) {
  const account = await requireStaff();
  const { id } = await params;
  const employee = mockEmployees.find((e) => String(e.maNhanVien) === id);
  if (!employee) notFound();
  return <EmployeeDetail employee={employee} isSelf={employee.maNhanVien === account.maNhanVien} />;
}
