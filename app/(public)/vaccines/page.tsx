import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/icon";
import { VaccineCatalog } from "@/components/vaccines/vaccine-catalog";
import { getPublicVaccines } from "@/lib/api/public";

export const metadata: Metadata = {
  title: "Danh mục vắc xin",
};

export default function VaccinesPage() {
  return (
    <div className="bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-slate-500">
          <Link href="/" className="hover:text-teal-700">
            Trang chủ
          </Link>
          <Icon name="chevronRight" className="size-4" />
          <span className="font-medium text-slate-900">Danh mục vắc xin</span>
        </nav>
        <div className="mb-6 mt-3">
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Danh mục vắc xin</h1>
          <p className="mt-2 max-w-2xl text-slate-600">
            Vắc xin chính hãng, được cấp phép và bảo quản lạnh đạt chuẩn. Tra cứu bệnh phòng ngừa, độ tuổi tiêm và giá
            từng loại vắc xin.
          </p>
        </div>
        <Suspense
          fallback={
            <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500" role="status">
              <Icon name="loader" className="size-4 animate-spin" />
              Đang tải danh mục vắc xin...
            </div>
          }
        >
          <CatalogLoader />
        </Suspense>
      </div>
    </div>
  );
}

async function CatalogLoader() {
  return <VaccineCatalog vaccines={await getPublicVaccines()} />;
}
