import type { Metadata } from "next";
import Link from "next/link";
import { primaryLinkClass } from "@/components/dashboard/page-header";
import { Icon } from "@/components/icon";
import { formatDateTime } from "@/lib/format";
import { getMyReactions } from "@/lib/api/customer";

export const metadata: Metadata = {
  title: "Phản ứng sau tiêm",
};

export default async function MyReactionsPage() {
  const reactions = await getMyReactions();
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-slate-500">
        <Link href="/" className="hover:text-teal-700">
          Trang chủ
        </Link>
        <Icon name="chevronRight" className="size-4" />
        <Link href="/profile" className="hover:text-teal-700">
          Hồ sơ cá nhân
        </Link>
        <Icon name="chevronRight" className="size-4" />
        <span className="font-medium text-slate-900">Phản ứng sau tiêm</span>
      </nav>
      <div className="mt-3 mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Phản ứng sau tiêm</h1>
          <p className="mt-1 text-sm text-slate-500">
            Báo cho bác sĩ các triệu chứng sau tiêm để được theo dõi và tư vấn kịp thời.
          </p>
        </div>
        <Link href="/my-reactions/new" className={primaryLinkClass}>
          <Icon name="plus" className="size-4" />
          Báo phản ứng
        </Link>
      </div>

      {reactions.length === 0 ? (
        <section className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-5 py-14 text-center shadow-sm">
          <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <Icon name="messageHeart" className="size-6" />
          </div>
          <p className="mt-3 font-medium text-slate-900">Bạn chưa gửi phản hồi sau tiêm nào</p>
          <p className="mt-1 text-sm text-slate-500">Nếu thấy cơ thể có phản ứng bất thường sau tiêm, hãy báo cho chúng tôi.</p>
        </section>
      ) : (
        <ul className="space-y-4">
          {reactions.map((r) => (
            <li key={r.maPhanHoi} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                    <Icon name="syringe" className="size-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900">{r.tenVacXin}</p>
                    <p className="text-xs text-slate-500">
                      {r.thoiGianTiem ? `Tiêm ${formatDateTime(r.thoiGianTiem)}` : "Chưa rõ thời gian tiêm"}
                      {r.diaDiemTiem && ` · ${r.diaDiemTiem}`}
                    </p>
                  </div>
                </div>
                <span className="text-xs tabular-nums text-slate-500">Gửi {formatDateTime(r.ngayGui)}</span>
              </div>
              <p className="mt-3 whitespace-pre-line text-sm text-slate-700">{r.ketQuaTrieuChung}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
