import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell, type AuthHighlight } from "@/components/auth/auth-shell";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Đăng nhập",
};

const highlights: AuthHighlight[] = [
  {
    icon: "calendar",
    title: "Lịch tiêm & đăng ký",
    text: "Theo dõi lịch tiêm, xác nhận đăng ký và ghi nhận mũi tiêm theo thời gian thực.",
  },
  {
    icon: "fileHeart",
    title: "Hồ sơ bệnh án điện tử",
    text: "Lưu trữ lịch sử tiêm, kê đơn và nhắc lịch mũi tiếp theo cho từng khách hàng.",
  },
  {
    icon: "package",
    title: "Kho vắc xin an toàn",
    text: "Quản lý lô, hạn dùng theo nguyên tắc FEFO, truy vết lô khi có phản ứng sau tiêm.",
  },
];

export default function LoginPage() {
  return (
    <AuthShell
      heading="Quản lý tiêm chủng an toàn, chính xác và tận tâm"
      intro="Nền tảng hỗ trợ đội ngũ y tế chăm sóc sức khỏe cộng đồng – từ lịch tiêm, hồ sơ bệnh án đến kho vắc xin."
      highlights={highlights}
      title="Đăng nhập"
      subtitle="Vui lòng đăng nhập để truy cập hệ thống quản lý tiêm chủng."
      footer={
        <p className="mt-6 text-center text-sm text-slate-500">
          Chưa có tài khoản?{" "}
          <Link href="/register" className="font-semibold text-teal-700 hover:text-teal-800">
            Đăng ký tài khoản khách hàng
          </Link>
        </p>
      }
    >
      <Suspense fallback={<div className="h-80 animate-pulse rounded-xl bg-slate-100" aria-hidden="true" />}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
