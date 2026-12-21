import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell, type AuthHighlight } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "./forgot-password-form";

export const metadata: Metadata = {
  title: "Quên mật khẩu",
};

const highlights: AuthHighlight[] = [
  {
    icon: "mail",
    title: "Liên kết gửi qua email",
    text: "Liên kết đặt lại mật khẩu được gửi tới email bạn đã đăng ký với trung tâm.",
  },
  {
    icon: "clock",
    title: "Hiệu lực 15 phút, dùng một lần",
    text: "Liên kết tự hết hạn sau 15 phút và không thể dùng lại sau khi đã đặt mật khẩu.",
  },
  {
    icon: "shieldPlus",
    title: "Bảo vệ tài khoản",
    text: "Sau khi đổi mật khẩu, mọi phiên đăng nhập cũ trên các thiết bị khác sẽ bị đăng xuất.",
  },
];

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      heading="Lấy lại quyền truy cập tài khoản an toàn"
      intro="Đừng lo nếu bạn quên mật khẩu. Chỉ cần email đã đăng ký, bạn có thể tạo mật khẩu mới trong vài phút."
      highlights={highlights}
      title="Quên mật khẩu"
      subtitle="Nhập email đã đăng ký, chúng tôi sẽ gửi liên kết để bạn đặt lại mật khẩu."
      footer={
        <p className="mt-6 text-center text-sm text-slate-500">
          Đã nhớ mật khẩu?{" "}
          <Link href="/login" className="font-semibold text-teal-700 hover:text-teal-800">
            Quay lại đăng nhập
          </Link>
        </p>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
