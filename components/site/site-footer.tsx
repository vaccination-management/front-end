import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { Icon } from "@/components/icon";
import { siteConfig } from "@/lib/site";
import type { TaiKhoanChiTietResponse } from "@/lib/types";

const guestLinks = [
  { label: "Đăng nhập", href: "/login" },
  { label: "Đăng ký tài khoản", href: "/register" },
  { label: "Quên mật khẩu", href: "/forgot-password" },
];

const customerLinks = [
  { label: "Hồ sơ cá nhân", href: "/profile" },
  { label: "Lịch hẹn tiêm", href: "/my-registrations" },
  { label: "Giao dịch & biên lai", href: "/my-transactions" },
];

const staffLinks = [
  { label: "Trang quản trị", href: "/dashboard" },
  { label: "Hồ sơ của tôi", href: "/dashboard/profile" },
];

const serviceColumn = [
  {
    title: "Dịch vụ",
    links: [
      { label: "Danh mục vắc xin", href: "/vaccines" },
      { label: "Lịch tiêm chủng", href: "/#lich-tiem" },
      { label: "Thông tin dịch bệnh", href: "/#dich-benh" },
      { label: "Hỏi đáp – Tư vấn", href: "/#hoi-dap" },
      { label: "Góp ý cho trung tâm", href: "/my-feedback" },
    ],
  },
];

interface SiteFooterProps {
  /** Signed-in account; the account column then links to that person's own pages instead of login. */
  account?: Pick<TaiKhoanChiTietResponse, "tenVaiTro"> | null;
}

export function SiteFooter({ account = null }: SiteFooterProps) {
  const accountLinks = !account ? guestLinks : account.tenVaiTro === "NGUOI_DUNG" ? customerLinks : staffLinks;
  const columns = [...serviceColumn, { title: "Tài khoản", links: accountLinks }];
  return (
    <footer className="bg-teal-950 text-teal-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="lg:col-span-2">
          <BrandLogo variant="light" />
          <p className="mt-4 max-w-sm text-sm text-teal-100/80">{siteConfig.slogan}</p>
          <ul className="mt-5 space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <Icon name="mapPin" className="mt-0.5 size-4 shrink-0 text-teal-300" />
              {siteConfig.address}
            </li>
            <li className="flex items-center gap-2">
              <Icon name="phone" className="size-4 shrink-0 text-teal-300" />
              Hotline: <span className="font-semibold text-white">{siteConfig.hotline}</span>
            </li>
            <li className="flex items-center gap-2">
              <Icon name="clock" className="size-4 shrink-0 text-teal-300" />
              {siteConfig.workingHours}
            </li>
          </ul>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <p className="font-semibold text-white">{col.title}</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-teal-100/80 transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-teal-100/60 sm:px-6 lg:px-8">
          © {siteConfig.name}. Thông tin trên website mang tính tham khảo, không thay thế chỉ định của bác sĩ.
        </p>
      </div>
    </footer>
  );
}
