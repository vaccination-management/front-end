import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { Icon, type IconName } from "@/components/icon";
import { Card } from "@/components/ui/card";
import { StockBadge } from "@/components/vaccines/vaccine-card";
import { formatCurrency, formatDate, formatNumber, formatTime } from "@/lib/format";
import { getPublicEpidemics, getPublicVaccine, getUpcomingSchedules } from "@/lib/api/public";
import { CUSTOMER_ROLE, loginPath } from "@/lib/auth/routes";
import { getCurrentAccount } from "@/lib/auth/session";
import { siteConfig } from "@/lib/site";
import type { LichTiemChungResponse, TaiKhoanChiTietResponse, ThongTinDichBenhResponse, VacXinResponse } from "@/lib/types";

export const metadata: Metadata = {
  title: "Thông tin vắc xin",
};

function Spec({ icon, label, children }: { icon: IconName; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
        <Icon name={icon} className="size-4.5" />
      </div>
      <div className="min-w-0">
        <dt className="text-xs text-slate-500">{label}</dt>
        <dd className="mt-0.5 text-sm font-medium text-slate-900">{children || "—"}</dd>
      </div>
    </div>
  );
}

const notes = [
  "Mang theo giấy tờ tùy thân và sổ tiêm chủng (nếu có).",
  "Bác sĩ khám sàng lọc trước khi tiêm; báo cho bác sĩ nếu đang sốt, mang thai hoặc có tiền sử dị ứng.",
  "Ở lại theo dõi 30 phút tại trung tâm sau khi tiêm.",
  "Theo dõi tại nhà 24 – 48 giờ; liên hệ hotline nếu sốt cao, khó thở hoặc phát ban.",
];

export default function VaccineDetailPage({ params }: PageProps<"/vaccines/[id]">) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center gap-2 bg-slate-50 text-sm text-slate-500" role="status">
          <Icon name="loader" className="size-4 animate-spin" />
          Đang tải thông tin vắc xin...
        </div>
      }
    >
      <VaccineDetailLoader params={params} />
    </Suspense>
  );
}

async function VaccineDetailLoader({ params }: { params: PageProps<"/vaccines/[id]">["params"] }) {
  const { id } = await params;
  const [vaccine, signedIn] = await Promise.all([getPublicVaccine(id), getCurrentAccount()]);
  if (!vaccine) notFound();
  const [schedules, epidemics] = await Promise.all([
    getUpcomingSchedules(vaccine.maVacXin),
    getPublicEpidemics(vaccine.maVacXin),
  ]);
  const account = signedIn?.tenVaiTro === CUSTOMER_ROLE ? signedIn : null;
  return <VaccineDetail vaccine={vaccine} account={account} schedules={schedules} epidemics={epidemics} />;
}

interface VaccineDetailProps {
  vaccine: VacXinResponse;
  account: TaiKhoanChiTietResponse | null;
  schedules: LichTiemChungResponse[];
  epidemics: ThongTinDichBenhResponse[];
}

function VaccineDetail({ vaccine, account, schedules, epidemics }: VaccineDetailProps) {
  const registerHref = (query: string) => {
    const target = `/my-registrations/new?${query}`;
    return account ? target : loginPath(target);
  };
  const available = vaccine.tinhTrang === "CON_HANG";

  return (
    <div className="bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-slate-500">
          <Link href="/" className="hover:text-teal-700">
            Trang chủ
          </Link>
          <Icon name="chevronRight" className="size-4" />
          <Link href="/vaccines" className="hover:text-teal-700">
            Danh mục vắc xin
          </Link>
          <Icon name="chevronRight" className="size-4" />
          <span className="font-medium text-slate-900">{vaccine.tenVacXin}</span>
        </nav>

        <Link
          href="/vaccines"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-teal-700"
        >
          <Icon name="chevronRight" className="size-4 rotate-180" />
          Quay lại danh mục vắc xin
        </Link>

        <div className="mt-4 grid gap-6 lg:grid-cols-3">
          <div className="min-w-0 space-y-6 lg:col-span-2">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start gap-4">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-teal-700 text-white">
                  <Icon name="vial" className="size-7" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-bold text-slate-900">{vaccine.tenVacXin}</h1>
                    <StockBadge vaccine={vaccine} />
                  </div>
                  <p className="mt-1 text-slate-600">Phòng bệnh: {vaccine.phongTriBenh}</p>
                  {vaccine.loaiVacXin && (
                    <span className="mt-3 inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                      {vaccine.loaiVacXin}
                    </span>
                  )}
                </div>
              </div>
            </section>

            <Card title="Thông tin vắc xin">
              <dl className="grid gap-5 p-5 sm:grid-cols-2">
                <Spec icon="shieldPlus" label="Phòng bệnh">
                  {vaccine.phongTriBenh}
                </Spec>
                <Spec icon="package" label="Loại vắc xin">
                  {vaccine.loaiVacXin}
                </Spec>
                <Spec icon="users" label="Độ tuổi tiêm chủng">
                  {vaccine.doTuoiTiemChung}
                </Spec>
                <Spec icon="syringe" label="Hàm lượng">
                  {vaccine.hamLuong}
                </Spec>
                <Spec icon="mapPin" label="Nước sản xuất">
                  {vaccine.nuocSanXuat}
                </Spec>
                <Spec icon="clipboardCheck" label="Số giấy phép">
                  {vaccine.soGiayPhep}
                </Spec>
                <div className="sm:col-span-2">
                  <Spec icon="activity" label="Điều kiện bảo quản">
                    {vaccine.dieuKienBaoQuan}
                  </Spec>
                </div>
              </dl>
            </Card>

            <Card title="Lịch tiêm sắp tới" description="Các buổi tiêm sử dụng vắc xin này tại trung tâm">
              {schedules.length === 0 ? (
                <p className="px-5 py-8 text-center text-sm text-slate-500">
                  Chưa có buổi tiêm nào được lên lịch. Vui lòng liên hệ hotline {siteConfig.hotline} để được tư vấn.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {schedules.map((s) => {
                    const full = s.soChoConLai === 0;
                    return (
                      <li key={s.maLichTiem} className="flex flex-wrap items-center gap-4 px-5 py-4">
                        <div className="flex w-14 shrink-0 flex-col items-center rounded-xl bg-teal-50 py-2 text-teal-800">
                          <span className="text-lg font-bold leading-none">{formatDate(s.thoiGianTiem).slice(0, 2)}</span>
                          <span className="mt-1 text-[11px] font-medium">Th {formatDate(s.thoiGianTiem).slice(3, 5)}</span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium tabular-nums text-slate-900">
                            {formatTime(s.thoiGianTiem)} · {formatDate(s.thoiGianTiem)}
                          </p>
                          <p className="text-sm text-slate-500">{s.diaDiem}</p>
                        </div>
                        <span className={`text-sm font-medium ${full ? "text-rose-700" : "text-slate-600"}`}>
                          {full ? "Đã đủ chỗ" : `Còn ${s.soChoConLai} chỗ`}
                        </span>
                        {!full && (
                          <Link
                            href={registerHref(`lich=${s.maLichTiem}`)}
                            className="inline-flex h-9 items-center rounded-lg border border-teal-700 px-3.5 text-sm font-semibold text-teal-800 transition hover:bg-teal-700 hover:text-white"
                          >
                            Đăng ký
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </Card>

            {epidemics.length > 0 && (
              <Card title="Dịch bệnh liên quan" description="Ổ dịch gần đây có thể phòng ngừa bằng vắc xin này">
                <ul className="divide-y divide-slate-100">
                  {epidemics.map((e) => (
                    <li key={e.maDichBenh} className="flex items-start gap-3 px-5 py-4">
                      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                        <Icon name="virus" className="size-4.5" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">
                          {e.loaiBenhDich} · {e.diaChi}
                        </p>
                        <p className="text-sm text-slate-500">
                          {e.soNguoiBiNhiem != null && `${formatNumber(e.soNguoiBiNhiem)} ca ghi nhận · `}khảo sát{" "}
                          {formatDate(e.thoiDiemKhaoSat)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </Card>
            )}
          </div>

          <aside className="space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-24">
              <p className="text-sm text-slate-500">Giá tiêm</p>
              <p className="mt-1">
                <span className="text-3xl font-bold tabular-nums text-teal-800">{formatCurrency(vaccine.giaBan)}</span>
                <span className="text-sm text-slate-500"> / {vaccine.donViTinh?.toLowerCase()}</span>
              </p>
              <p className="mt-2 text-xs text-slate-500">Giá đã bao gồm khám sàng lọc trước tiêm.</p>
              {available ? (
                <Link
                  href={registerHref(`vacxin=${vaccine.maVacXin}`)}
                  className="mt-5 flex h-11 items-center justify-center gap-2 rounded-lg bg-teal-700 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
                >
                  <Icon name="calendar" className="size-4" />
                  Đăng ký tiêm
                </Link>
              ) : (
                <p className="mt-5 rounded-lg bg-slate-100 px-3 py-2.5 text-center text-sm font-medium text-slate-600">
                  Vắc xin đang tạm hết, vui lòng quay lại sau
                </p>
              )}
              <a
                href={`tel:${siteConfig.hotline.replace(/\s/g, "")}`}
                className="mt-3 flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                <Icon name="phone" className="size-4" />
                Tư vấn: {siteConfig.hotline}
              </a>
              {!account && (
                <p className="mt-3 text-center text-xs text-slate-500">Cần đăng nhập để đặt lịch tiêm trực tuyến.</p>
              )}
            </section>

            <Card title="Lưu ý khi tiêm">
              <ul className="space-y-3 p-5 text-sm text-slate-600">
                {notes.map((n) => (
                  <li key={n} className="flex gap-2">
                    <Icon name="checkCircle" className="mt-0.5 size-4 shrink-0 text-teal-700" />
                    {n}
                  </li>
                ))}
              </ul>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}
