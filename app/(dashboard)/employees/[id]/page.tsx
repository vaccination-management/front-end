import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EmployeeDetail } from "@/components/employees/employee-detail";
import { mockEmployees, mockStaffDetail } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Chi tiết nhân viên",
};

export function generateStaticParams() {
  return mockEmployees.map((e) => ({ id: String(e.maNhanVien) }));
}

export default async function EmployeeDetailPage({ params }: PageProps<"/employees/[id]">) {
  const { id } = await params;
  const employee = mockEmployees.find((e) => String(e.maNhanVien) === id);
  if (!employee) notFound();
  return <EmployeeDetail employee={employee} isSelf={employee.maNhanVien === mockStaffDetail.maNhanVien} />;
}
