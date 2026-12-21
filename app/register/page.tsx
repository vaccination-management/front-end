import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell, type AuthHighlight } from "@/components/auth/auth-shell";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = {
  title: "Đăng ký tài khoản",
};

const highlights: AuthHighlight[] = [
  {
    icon: "calendar",
    title: "Đặt lịch tiêm trực tuyến",
    text: "Chọn vắc xin và buổi tiêm phù hợp, theo dõi trạng thái xác nhận ngay trên website.",
  },
  {
    icon: "fileHeart",
    title: "Hồ sơ tiêm chủng điện tử",
    text: "Tra cứu lịch sử tiêm và các mũi tiêm dự kiến của bạn mọi lúc, mọi nơi.",
  },
  {
    icon: "bell",
    title: "Nhắc lịch tự động",
    text: "Nhận email nhắc lịch trước ngày tiêm mũi tiếp theo, không lo bỏ lỡ.",
  },
];

export default function RegisterPage() {
  return (
    <AuthShell
      heading="Tạo tài khoản để chủ động chăm sóc sức khỏe"
      intro="Chỉ mất 1 phút để đăng ký. Tài khoản giúp bạn đặt lịch, theo dõi hồ sơ tiêm chủng và gửi câu hỏi cho chuyên gia."
      highlights={highlights}
      title="Đăng ký tài khoản"
      subtitle="Điền thông tin bên dưới để tạo tài khoản khách hàng. Các trường có dấu * là bắt buộc."
      wide
      footer={
        <p className="mt-6 text-center text-sm text-slate-500">
          Đã có tài khoản?{" "}
          <Link href="/login" className="font-semibold text-teal-700 hover:text-teal-800">
            Đăng nhập
          </Link>
        </p>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}
