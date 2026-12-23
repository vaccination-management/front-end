"use client";

import Link from "next/link";
import { useState } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { Icon } from "@/components/icon";
import { logoutAction } from "@/lib/auth/actions";
import { getInitials, ROLE_LABELS } from "@/lib/format";
import type { TaiKhoanChiTietResponse } from "@/lib/types";

const links = [
  { label: "Quy trình", href: "/#quy-trinh" },
  { label: "Vắc xin", href: "/vaccines" },
  { label: "Lịch tiêm", href: "/#lich-tiem" },
  { label: "Dịch bệnh", href: "/#dich-benh" },
  { label: "Hỏi đáp", href: "/#hoi-dap" },
];

interface SiteHeaderProps {
  account?: Pick<TaiKhoanChiTietResponse, "tenDangNhap" | "hoTen" | "tenVaiTro"> | null;
}

function AccountMenu({ account }: { account: NonNullable<SiteHeaderProps["account"]> }) {
  return (
    <div className="flex items-center gap-2">
      {account.tenVaiTro === "NGUOI_DUNG" && (
        <Link
          href="/my-registrations"
          title="Lịch hẹn tiêm của tôi"
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-teal-50 hover:text-teal-800"
        >
          <Icon name="calendar" className="size-4.5" />
          <span className="hidden md:inline">Lịch hẹn</span>
        </Link>
      )}
      <Link
        href="/profile"
        className="flex items-center gap-2.5 rounded-lg py-1 pl-1 pr-2 transition hover:bg-slate-50"
        title="Hồ sơ cá nhân"
      >
        <span className="flex size-9 items-center justify-center rounded-full bg-teal-700 text-sm font-semibold text-white">
          {getInitials(account.hoTen, account.tenDangNhap)}
        </span>
        <span className="hidden leading-tight sm:block">
          <span className="block text-sm font-semibold text-slate-900">{account.hoTen ?? account.tenDangNhap}</span>
          <span className="block text-xs text-slate-500">{ROLE_LABELS[account.tenVaiTro]}</span>
        </span>
      </Link>
      <form action={logoutAction}>
        <button
          type="submit"
          aria-label="Đăng xuất"
          title="Đăng xuất"
          className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
        >
          <Icon name="logOut" className="size-4.5" />
        </button>
      </form>
    </div>
  );
}

export function SiteHeader({ account = null }: SiteHeaderProps) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" aria-label="Trang chủ">
          <BrandLogo />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Điều hướng trang chủ">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-teal-50 hover:text-teal-800"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {account ? (
            <AccountMenu account={account} />
          ) : (
            <>
              <Link
                href="/login"
                className="hidden h-10 items-center rounded-lg px-4 text-sm font-semibold text-teal-800 transition hover:bg-teal-50 sm:inline-flex"
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className="hidden h-10 items-center rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 sm:inline-flex"
              >
                Đăng ký tài khoản
              </Link>
            </>
          )}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Đóng menu" : "Mở menu"}
            aria-expanded={open}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            <Icon name={open ? "x" : "menu"} />
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-slate-100 bg-white px-4 pb-4 pt-2 lg:hidden">
          <nav className="flex flex-col" aria-label="Điều hướng trang chủ">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-teal-50"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          {!account && (
          <div className="mt-3 grid grid-cols-2 gap-2 sm:hidden">
            <Link
              href="/login"
              className="flex h-10 items-center justify-center rounded-lg border border-teal-700 text-sm font-semibold text-teal-800"
            >
              Đăng nhập
            </Link>
            <Link
              href="/register"
              className="flex h-10 items-center justify-center rounded-lg bg-teal-700 text-sm font-semibold text-white"
            >
              Đăng ký
            </Link>
          </div>
          )}
        </div>
      )}
    </header>
  );
}
