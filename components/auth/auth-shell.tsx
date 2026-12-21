import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/brand-logo";
import { Icon, type IconName } from "@/components/icon";
import { siteConfig } from "@/lib/site";

export interface AuthHighlight {
  icon: IconName;
  title: string;
  text: string;
}

interface AuthShellProps {
  heading: string;
  intro: string;
  highlights: AuthHighlight[];
  title: string;
  subtitle: string;
  wide?: boolean;
  footer?: ReactNode;
  children: ReactNode;
}

export function AuthShell({
  heading,
  intro,
  highlights,
  title,
  subtitle,
  wide = false,
  footer,
  children,
}: AuthShellProps) {
  return (
    <main className="flex min-h-screen flex-1">
      <section className="bg-medical-pattern relative hidden w-[42%] max-w-2xl overflow-hidden text-white lg:flex lg:flex-col">
        <div className="bg-cross-grid absolute inset-0" aria-hidden="true" />
        <div className="sticky top-0 flex h-screen flex-col justify-between p-12">
          <Link href="/" aria-label="Về trang chủ" className="self-start">
            <BrandLogo variant="light" />
          </Link>

          <div className="max-w-md">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-teal-50 ring-1 ring-white/20">
              <Icon name="shieldPlus" className="size-4" />
              {siteConfig.slogan}
            </span>
            <h1 className="mt-5 text-3xl font-bold leading-tight xl:text-4xl">{heading}</h1>
            <p className="mt-4 text-teal-50/90">{intro}</p>

            <ul className="mt-10 space-y-5">
              {highlights.map((item) => (
                <li key={item.title} className="flex gap-4">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-white/10 ring-1 ring-white/20">
                    <Icon name={item.icon} className="size-5" />
                  </div>
                  <div>
                    <p className="font-semibold">{item.title}</p>
                    <p className="mt-0.5 text-sm text-teal-50/80">{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-sm text-teal-100/80">
            Hotline hỗ trợ: <span className="font-semibold text-white">{siteConfig.hotline}</span>
          </p>
        </div>
      </section>

      <section className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <div className={`w-full ${wide ? "max-w-2xl" : "max-w-md"}`}>
          <div className="mb-8 lg:hidden">
            <Link href="/" aria-label="Về trang chủ" className="inline-block">
              <BrandLogo />
            </Link>
          </div>

          <Link
            href="/"
            className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-teal-700"
          >
            <Icon name="chevronRight" className="size-4 rotate-180" />
            Về trang chủ
          </Link>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
              <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
            </div>
            {children}
          </div>

          {footer}
          <p className="mt-8 flex items-center justify-center gap-2 text-center text-xs text-slate-400">
            <Icon name="lock" className="size-3.5 shrink-0" />
            Thông tin của bạn được bảo mật theo quy định về dữ liệu y tế
          </p>
        </div>
      </section>
    </main>
  );
}
