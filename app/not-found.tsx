import type { Metadata } from "next";
import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { NotFoundState } from "@/components/errors/not-found-state";

export const metadata: Metadata = {
  title: "Không tìm thấy trang",
};

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-1 flex-col bg-slate-50">
      <header className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <Link href="/" aria-label="Trang chủ" className="inline-block">
          <BrandLogo />
        </Link>
      </header>
      <NotFoundState homeHref="/" homeLabel="Về trang chủ" secondary={{ href: "/vaccines", label: "Xem danh mục vắc xin" }} />
    </main>
  );
}
