"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { Icon } from "@/components/icon";
import { logoutAction } from "@/lib/auth/actions";
import { getInitials, ROLE_LABELS } from "@/lib/format";
import { siteConfig } from "@/lib/site";
import type { TaiKhoanChiTietResponse } from "@/lib/types";
import { getNavGroupsForRole, type NavGroup } from "./nav-items";

interface DashboardShellProps {
  account: Pick<TaiKhoanChiTietResponse, "tenDangNhap" | "hoTen" | "tenVaiTro">;
  children: ReactNode;
}

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  if (href === "/dashboard") return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavList({
  groups,
  pathname,
  onNavigate,
}: {
  groups: NavGroup[];
  pathname: string | null;
  onNavigate: () => void;
}) {
  return (
    <nav className="space-y-6" aria-label="Điều hướng chính">
      {groups.map((group) => (
        <div key={group.title}>
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {group.title}
          </p>
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
                      active
                        ? "bg-teal-50 text-teal-800 ring-1 ring-teal-100"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <Icon
                      name={item.icon}
                      className={`size-4.5 ${active ? "text-teal-700" : "text-slate-400"}`}
                    />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function ActiveNavList(props: { groups: NavGroup[]; onNavigate: () => void }) {
  const pathname = usePathname();
  return <NavList {...props} pathname={pathname} />;
}

function TodayLabel() {
  const [label, setLabel] = useState<string | null>(null);
  useEffect(() => {
    const text = new Intl.DateTimeFormat("vi-VN", {
      weekday: "long",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(new Date());
    const timer = setTimeout(() => setLabel(text.charAt(0).toUpperCase() + text.slice(1)), 0);
    return () => clearTimeout(timer);
  }, []);
  return <span className="min-w-36">{label ?? " "}</span>;
}

export function DashboardShell({ account, children }: DashboardShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const groups = getNavGroupsForRole(account.tenVaiTro);
  const closeSidebar = () => setSidebarOpen(false);
  const initials = getInitials(account.hoTen, account.tenDangNhap);

  return (
    <div className="flex min-h-screen flex-1">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Đóng menu"
          onClick={closeSidebar}
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-200 bg-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-100 px-5">
          <Link href="/" aria-label="Về trang chủ">
            <BrandLogo />
          </Link>
          <button
            type="button"
            onClick={closeSidebar}
            aria-label="Đóng menu"
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <Icon name="x" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-5">
          <Suspense fallback={<NavList groups={groups} pathname={null} onNavigate={closeSidebar} />}>
            <ActiveNavList groups={groups} onNavigate={closeSidebar} />
          </Suspense>
        </div>

        <div className="border-t border-slate-100 p-4">
          <div className="rounded-xl bg-teal-50 p-4">
            <p className="text-xs font-medium text-teal-800">Đường dây nóng hỗ trợ</p>
            <p className="mt-1 flex items-center gap-2 text-lg font-bold text-teal-900">
              <Icon name="phone" className="size-4" />
              {siteConfig.hotline}
            </p>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Mở menu"
            className="rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
          >
            <Icon name="menu" />
          </button>

          <div className="relative hidden max-w-md flex-1 md:block">
            <Icon
              name="search"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              placeholder="Tìm khách hàng, mã đăng ký, vắc xin..."
              className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:ring-4 focus:ring-teal-100"
            />
          </div>

          <div className="ml-auto flex items-center gap-2 sm:gap-4">
            <span className="hidden items-center gap-2 text-sm text-slate-500 xl:flex">
              <Icon name="calendar" className="size-4" />
              <TodayLabel />
            </span>

            <button
              type="button"
              aria-label="Thông báo"
              className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
            >
              <Icon name="bell" />
              <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-rose-500 ring-2 ring-white" />
            </button>

            <div className="flex items-center gap-3 border-l border-slate-200 pl-3 sm:pl-4">
              <Link
                href="/dashboard/profile"
                title="Hồ sơ cá nhân"
                className="flex items-center gap-3 rounded-lg py-1 pl-1 pr-2 transition hover:bg-slate-50"
              >
                <span className="flex size-9 items-center justify-center rounded-full bg-teal-700 text-sm font-semibold text-white">
                  {initials}
                </span>
                <span className="hidden leading-tight sm:block">
                  <span className="block text-sm font-semibold text-slate-900">
                    {account.hoTen ?? account.tenDangNhap}
                  </span>
                  <span className="block text-xs text-slate-500">{ROLE_LABELS[account.tenVaiTro]}</span>
                </span>
              </Link>
              <form action={logoutAction}>
                <button
                  type="submit"
                  aria-label="Đăng xuất"
                  title="Đăng xuất"
                  className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Icon name="logOut" className="size-4.5" />
                </button>
              </form>
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
