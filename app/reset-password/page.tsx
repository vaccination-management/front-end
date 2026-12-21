import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthShell, type AuthHighlight } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "./reset-password-form";

export const metadata: Metadata = {
  title: "Đặt lại mật khẩu",
};

const highlights: AuthHighlight[] = [
  {
    icon: "lock",
    title: "Mật khẩu mạnh",
    text: "Nên dùng ít nhất 8 ký tự, kết hợp chữ hoa, chữ thường, số và ký tự đặc biệt.",
  },
  {
    icon: "keyRound",
    title: "Không dùng lại mật khẩu cũ",
    text: "Tránh dùng mật khẩu đã dùng ở website khác để bảo vệ hồ sơ sức khỏe của bạn.",
  },
  {
    icon: "shieldPlus",
    title: "Đăng xuất thiết bị khác",
    text: "Sau khi đặt lại, mọi phiên đăng nhập cũ sẽ bị đăng xuất để đảm bảo an toàn.",
  },
];

function ResetPasswordFallback() {
  return (
    <div className="space-y-5" aria-hidden="true">
      {[0, 1].map((i) => (
        <div key={i}>
          <div className="mb-2 h-4 w-32 animate-pulse rounded bg-slate-100" />
          <div className="h-11 animate-pulse rounded-lg bg-slate-100" />
        </div>
      ))}
      <div className="h-11 animate-pulse rounded-lg bg-teal-100" />
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthShell
      heading="Tạo mật khẩu mới cho tài khoản của bạn"
      intro="Mật khẩu mới sẽ có hiệu lực ngay sau khi lưu. Hãy chọn mật khẩu bạn dễ nhớ nhưng khó đoán."
      highlights={highlights}
      title="Đặt lại mật khẩu"
      subtitle="Nhập mật khẩu mới cho tài khoản của bạn."
      footer={
        <p className="mt-6 text-center text-sm text-slate-500">
          <Link href="/login" className="font-semibold text-teal-700 hover:text-teal-800">
            Quay lại đăng nhập
          </Link>
        </p>
      }
    >
      <Suspense fallback={<ResetPasswordFallback />}>
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
