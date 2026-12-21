import Link from "next/link";
import type { ReactNode } from "react";
import { EpidemicList } from "@/components/dashboard/widgets";
import { Icon, type IconName } from "@/components/icon";
import { ConsultationForm } from "@/components/site/consultation-form";
import { formatCurrency, formatDate, formatNumber, formatTime } from "@/lib/format";
import {
  mockEpidemics,
  mockFaqs,
  mockNextDoses,
  mockOverview,
  mockUpcomingSchedules,
  mockVaccines,
} from "@/lib/mock-data";
import { getMockSession } from "@/lib/session";
import { siteConfig } from "@/lib/site";
import type { TaiKhoanChiTietResponse } from "@/lib/types";

const steps: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "clipboardCheck",
    title: "Đăng ký lịch tiêm",
    text: "Chọn vắc xin và buổi tiêm phù hợp ngay trên website, không cần xếp hàng.",
  },
  {
    icon: "checkCircle",
    title: "Xác nhận đăng ký",
    text: "Trung tâm xác nhận và gửi email thông báo thời gian, địa điểm tiêm.",
  },
  {
    icon: "stethoscope",
    title: "Khám sàng lọc & tiêm",
    text: "Bác sĩ khám sàng lọc trước khi tiêm, theo dõi 30 phút sau tiêm tại trung tâm.",
  },
  {
    icon: "bell",
    title: "Theo dõi & nhắc lịch",
    text: "Lưu hồ sơ tiêm chủng điện tử, tự động nhắc lịch mũi tiếp theo qua email.",
  },
];

function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-teal-700">{eyebrow}</p>
        <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">{title}</h2>
        <p className="mt-3 text-slate-600">{description}</p>
      </div>
      {action}
    </div>
  );
}

function DateBadge({ value, tone = "solid" }: { value: string; tone?: "solid" | "danger" }) {
  return (
    <div
      className={`flex w-16 shrink-0 flex-col items-center justify-center rounded-xl py-3 ${
        tone === "danger" ? "bg-rose-600 text-white" : "bg-teal-700 text-white"
      }`}
    >
      <span className="text-2xl font-bold leading-none">{formatDate(value).slice(0, 2)}</span>
      <span className="mt-1 text-xs">Th {formatDate(value).slice(3, 5)}</span>
    </div>
  );
}

function MyNextDose({ account }: { account: TaiKhoanChiTietResponse }) {
  const next = [...mockNextDoses].sort((a, b) => a.thoiGianTiemDuKien.localeCompare(b.thoiGianTiemDuKien))[0];
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs text-slate-500">Xin chào, {account.hoTen ?? account.tenDangNhap}</p>
          <p className="text-sm font-semibold text-slate-900">Mũi tiêm tiếp theo của bạn</p>
        </div>
        {next?.quaHan && (
          <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700 ring-1 ring-rose-600/20">
            Quá hạn
          </span>
        )}
      </div>
      {next ? (
        <div className="mt-5 flex gap-4">
          <DateBadge value={next.thoiGianTiemDuKien} tone={next.quaHan ? "danger" : "solid"} />
          <div className="min-w-0">
            <p className="font-semibold text-slate-900">{next.tenVacXin}</p>
            <p className="text-sm text-slate-500">Phòng bệnh {next.phongTriBenh?.toLowerCase()}</p>
            <p className={`mt-2 text-sm ${next.quaHan ? "font-medium text-rose-700" : "text-slate-600"}`}>
              {next.quaHan ? "Đã quá ngày tiêm dự kiến, hãy đặt lịch sớm" : `Dự kiến ngày ${formatDate(next.thoiGianTiemDuKien)}`}
            </p>
          </div>
        </div>
      ) : (
        <p className="mt-5 text-sm text-slate-600">Bạn chưa có mũi tiêm nào cần tiêm tiếp.</p>
      )}
      <div className="mt-6 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5">
        <Link
          href="/#lich-tiem"
          className="flex h-10 items-center justify-center rounded-lg bg-teal-700 text-sm font-semibold text-white transition hover:bg-teal-800"
        >
          Đặt lịch tiêm
        </Link>
        <Link
          href="/profile"
          className="flex h-10 items-center justify-center rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 transition hover:border-teal-600 hover:text-teal-800"
        >
          Hồ sơ của tôi
        </Link>
      </div>
    </>
  );
}

function GuestPreview() {
  const nextSession = mockUpcomingSchedules.find((s) => (s.soChoConLai ?? 0) > 0);
  return (
    <>
      <div className="flex items-start gap-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
          <Icon name="lock" className="size-6" />
        </div>
        <div>
          <p className="font-semibold text-slate-900">Lịch tiêm của bạn</p>
          <p className="mt-1 text-sm text-slate-600">
            Đăng nhập để xem mũi tiêm tiếp theo, lịch sử tiêm và nhận nhắc lịch qua email.
          </p>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <Link
          href="/login"
          className="flex h-10 items-center justify-center rounded-lg bg-teal-700 text-sm font-semibold text-white transition hover:bg-teal-800"
        >
          Đăng nhập
        </Link>
        <Link
          href="/register"
          className="flex h-10 items-center justify-center rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 transition hover:border-teal-600 hover:text-teal-800"
        >
          Tạo tài khoản
        </Link>
      </div>
      {nextSession && (
        <div className="mt-6 border-t border-slate-100 pt-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Buổi tiêm sắp tới tại trung tâm</p>
          <div className="mt-3 flex gap-4">
            <DateBadge value={nextSession.thoiGianTiem} />
            <div className="min-w-0">
              <p className="font-semibold text-slate-900">{nextSession.tenVacXin}</p>
              <p className="text-sm text-slate-500">Phòng bệnh {nextSession.phongTriBenh?.toLowerCase()}</p>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-600">
                <Icon name="clock" className="size-4 shrink-0 text-slate-400" />
                {formatTime(nextSession.thoiGianTiem)} · Còn {nextSession.soChoConLai} chỗ
              </p>
            </div>
          </div>
          <Link
            href="/#lich-tiem"
            className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:text-teal-800"
          >
            Xem tất cả lịch tiêm
            <Icon name="chevronRight" className="size-4" />
          </Link>
        </div>
      )}
    </>
  );
}

function HeroPreview({ account }: { account: TaiKhoanChiTietResponse | null }) {
  return (
    <div className="relative mx-auto w-full max-w-md lg:mx-0">
      <div className="absolute -inset-4 rounded-[2rem] bg-teal-100/60 blur-2xl" aria-hidden="true" />
      <div className="relative rounded-2xl border border-slate-200 bg-white p-6 pb-10 shadow-xl shadow-teal-900/5">
        {account ? <MyNextDose account={account} /> : <GuestPreview />}
      </div>
      <div className="relative -mt-6 ml-auto mr-4 w-fit rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-lg sm:-mr-6">
        <p className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Icon name="shieldPlus" className="size-5 text-teal-700" />
          Hồ sơ tiêm chủng điện tử
        </p>
        <p className="mt-0.5 text-xs text-slate-500">Tra cứu lịch sử tiêm mọi lúc, mọi nơi</p>
      </div>
    </div>
  );
}

export default function PublicHomePage() {
  const account = getMockSession();
  const stats = [
    { value: formatNumber(mockOverview.soVacXin), label: "Loại vắc xin" },
    { value: formatNumber(mockOverview.soKhachHang), label: "Khách hàng tin chọn" },
    { value: formatNumber(mockOverview.soMuiTiemThangNay), label: "Mũi tiêm tháng này" },
  ];

  return (
    <>
      <section className="relative overflow-hidden bg-gradient-to-b from-teal-50/80 to-white">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-medium text-teal-800 ring-1 ring-teal-200">
              <Icon name="shieldPlus" className="size-4" />
              {siteConfig.slogan}
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-tight text-slate-900 sm:text-5xl">
              Tiêm chủng an toàn, <span className="text-teal-700">bảo vệ sức khỏe</span> cả gia đình
            </h1>
            <p className="mt-5 max-w-xl text-lg text-slate-600">
              Đặt lịch tiêm trực tuyến, được bác sĩ khám sàng lọc trước tiêm và theo dõi hồ sơ tiêm
              chủng điện tử cho mọi thành viên trong gia đình.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={account ? "/#lich-tiem" : "/login"}
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-teal-700 px-6 font-semibold text-white shadow-sm transition hover:bg-teal-800"
              >
                Đăng ký tiêm ngay
                <Icon name="arrowRight" className="size-4.5" />
              </Link>
              <Link
                href="/#lich-tiem"
                className="inline-flex h-12 items-center gap-2 rounded-lg border border-slate-300 bg-white px-6 font-semibold text-slate-700 transition hover:border-teal-600 hover:text-teal-800"
              >
                <Icon name="calendar" className="size-4.5" />
                Xem lịch tiêm
              </Link>
            </div>
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4">
              {stats.map((s) => (
                <div key={s.label}>
                  <dt className="text-xs text-slate-500 sm:text-sm">{s.label}</dt>
                  <dd className="mt-1 text-2xl font-bold text-slate-900">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <HeroPreview account={account} />
        </div>
      </section>

      <section id="quy-trinh" className="scroll-mt-20 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Quy trình tiêm chủng"
            title="4 bước đơn giản, an toàn"
            description="Quy trình chuẩn giúp bạn tiêm chủng nhanh chóng, được theo dõi sức khỏe trước và sau tiêm."
          />
          <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <li key={step.title} className="relative rounded-2xl border border-slate-200 bg-white p-6">
                <span className="absolute right-5 top-5 text-3xl font-bold text-slate-100">0{i + 1}</span>
                <div className="flex size-12 items-center justify-center rounded-xl bg-teal-700 text-white">
                  <Icon name={step.icon} className="size-6" />
                </div>
                <p className="mt-5 font-semibold text-slate-900">{step.title}</p>
                <p className="mt-2 text-sm text-slate-600">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="vac-xin" className="scroll-mt-20 bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Danh mục vắc xin"
            title="Vắc xin chính hãng, bảo quản đạt chuẩn"
            description="Vắc xin được cấp phép, bảo quản lạnh 2 – 8°C và quản lý theo từng lô để truy xuất nguồn gốc."
            action={
              <Link
                href="/vaccines"
                className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-teal-700 hover:text-teal-800"
              >
                Xem tất cả vắc xin
                <Icon name="chevronRight" className="size-4" />
              </Link>
            }
          />
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {mockVaccines.slice(0, 6).map((v) => {
              const available = v.tinhTrang === "CON_HANG";
              return (
                <li key={v.maVacXin} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex size-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                      <Icon name="vial" className="size-5" />
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
                        available
                          ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
                          : "bg-slate-100 text-slate-600 ring-slate-500/20"
                      }`}
                    >
                      <Icon name={available ? "checkCircle" : "alertCircle"} className="size-3.5" />
                      {available ? "Còn vắc xin" : "Tạm hết"}
                    </span>
                  </div>
                  <Link href={`/vaccines/${v.maVacXin}`} className="mt-4 text-lg font-semibold text-slate-900 hover:text-teal-700">
                    {v.tenVacXin}
                  </Link>
                  <p className="mt-1 text-sm text-slate-600">Phòng bệnh: {v.phongTriBenh}</p>
                  <dl className="mb-5 mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <dt className="text-xs text-slate-500">Độ tuổi</dt>
                      <dd className="font-medium text-slate-800">{v.doTuoiTiemChung}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Xuất xứ</dt>
                      <dd className="font-medium text-slate-800">{v.nuocSanXuat}</dd>
                    </div>
                  </dl>
                  <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
                    <p>
                      <span className="text-lg font-bold text-teal-800">{formatCurrency(v.giaBan)}</span>
                      <span className="text-xs text-slate-500"> / {v.donViTinh?.toLowerCase()}</span>
                    </p>
                    {available ? (
                      <Link
                        href="/login"
                        className="inline-flex h-9 items-center rounded-lg bg-teal-700 px-3.5 text-sm font-semibold text-white transition hover:bg-teal-800"
                      >
                        Đăng ký tiêm
                      </Link>
                    ) : (
                      <span className="inline-flex h-9 items-center rounded-lg bg-slate-100 px-3.5 text-sm font-medium text-slate-500">
                        Tạm hết
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section id="lich-tiem" className="scroll-mt-20 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Lịch tiêm chủng"
            title="Các buổi tiêm sắp diễn ra"
            description="Đăng ký sớm để giữ chỗ. Mỗi buổi tiêm có số lượng giới hạn để đảm bảo chất lượng khám sàng lọc."
          />
          <ul className="mt-10 grid gap-5 md:grid-cols-2">
            {mockUpcomingSchedules.map((s) => {
              const total = s.soLuongDuKien ?? 0;
              const percent = total > 0 ? Math.round((s.soChoDaDangKy / total) * 100) : 0;
              const full = s.soChoConLai === 0;
              return (
                <li key={s.maLichTiem} className="flex gap-5 rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex w-16 shrink-0 flex-col items-center justify-center self-start rounded-xl bg-teal-50 py-3 text-teal-800">
                    <span className="text-2xl font-bold leading-none">{formatDate(s.thoiGianTiem).slice(0, 2)}</span>
                    <span className="mt-1 text-xs font-medium">Th {formatDate(s.thoiGianTiem).slice(3, 5)}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-slate-900">{s.tenVacXin}</p>
                    <p className="text-sm text-slate-500">{s.phongTriBenh}</p>
                    <div className="mt-2 space-y-1 text-sm text-slate-600">
                      <p className="flex items-center gap-1.5">
                        <Icon name="clock" className="size-4 shrink-0 text-slate-400" />
                        {formatTime(s.thoiGianTiem)} · {formatDate(s.thoiGianTiem)}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Icon name="mapPin" className="size-4 shrink-0 text-slate-400" />
                        {s.diaDiem}
                      </p>
                      {s.doTuoiKhuyenNghi && (
                        <p className="flex items-center gap-1.5">
                          <Icon name="users" className="size-4 shrink-0 text-slate-400" />
                          {s.doTuoiKhuyenNghi}
                        </p>
                      )}
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
                      <div className="min-w-40 flex-1">
                        <div className="flex justify-between text-xs text-slate-500">
                          <span>{full ? "Đã đủ chỗ" : `Còn ${s.soChoConLai} chỗ`}</span>
                          <span>
                            {s.soChoDaDangKy}/{total}
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className={`h-full rounded-full ${full ? "bg-rose-500" : percent >= 80 ? "bg-amber-500" : "bg-teal-600"}`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                      {full ? (
                        <span className="inline-flex h-9 items-center rounded-lg bg-slate-100 px-3.5 text-sm font-medium text-slate-500">
                          Hết chỗ
                        </span>
                      ) : (
                        <Link
                          href="/login"
                          className="inline-flex h-9 items-center rounded-lg border border-teal-700 px-3.5 text-sm font-semibold text-teal-800 transition hover:bg-teal-700 hover:text-white"
                        >
                          Đăng ký
                        </Link>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section id="dich-benh" className="scroll-mt-20 bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Thông tin dịch bệnh"
            title="Cập nhật tình hình dịch bệnh"
            description="Theo dõi các ổ dịch mới được ghi nhận và vắc xin phòng bệnh tương ứng để chủ động bảo vệ bản thân."
          />
          <div className="mt-10 rounded-2xl bg-white">
            <EpidemicList epidemics={mockEpidemics} className="md:grid-cols-3" />
          </div>
          <p className="mt-6 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <Icon name="alertTriangle" className="mt-0.5 size-4 shrink-0" />
            Khi có dấu hiệu sốt cao, phát ban hoặc khó thở, hãy đến cơ sở y tế gần nhất hoặc gọi hotline{" "}
            {siteConfig.hotline} để được hướng dẫn.
          </p>
        </div>
      </section>

      <section id="hoi-dap" className="scroll-mt-20 py-16 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-5 lg:px-8">
          <div className="lg:col-span-3">
            <SectionHeading
              eyebrow="Hỏi đáp"
              title="Câu hỏi thường gặp"
              description="Giải đáp từ đội ngũ bác sĩ cho những thắc mắc phổ biến về tiêm chủng."
            />
            <div className="mt-8 divide-y divide-slate-200 rounded-2xl border border-slate-200">
              {mockFaqs.map((faq, i) => (
                <details key={faq.maCauHoi} className="group px-5" open={i === 0}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium text-slate-900 [&::-webkit-details-marker]:hidden">
                    {faq.noiDungCauHoi}
                    <Icon
                      name="chevronRight"
                      className="size-5 shrink-0 text-slate-400 transition-transform group-open:rotate-90"
                    />
                  </summary>
                  <p className="pb-5 text-sm leading-relaxed text-slate-600">{faq.noiDungTraLoi}</p>
                </details>
              ))}
            </div>
          </div>
          <div className="lg:col-span-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex size-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <Icon name="message" className="size-6" />
              </div>
              <h3 className="mt-4 text-xl font-bold text-slate-900">Gửi câu hỏi cho chuyên gia</h3>
              <p className="mt-1 mb-6 text-sm text-slate-600">
                Không tìm thấy câu trả lời? Hãy để lại câu hỏi, chúng tôi sẽ phản hồi qua email.
              </p>
              <ConsultationForm />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="bg-medical-pattern relative overflow-hidden rounded-3xl px-6 py-12 text-white sm:px-12">
          <div className="bg-cross-grid absolute inset-0" aria-hidden="true" />
          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">Sẵn sàng bảo vệ sức khỏe cho gia đình?</h2>
              <p className="mt-2 text-teal-50/90">
                Tạo tài khoản để đặt lịch tiêm, xem hồ sơ tiêm chủng và nhận nhắc lịch tự động.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/register"
                className="inline-flex h-12 items-center rounded-lg bg-white px-6 font-semibold text-teal-800 transition hover:bg-teal-50"
              >
                Đăng ký tài khoản
              </Link>
              <a
                href={`tel:${siteConfig.hotline.replace(/\s/g, "")}`}
                className="inline-flex h-12 items-center gap-2 rounded-lg px-6 font-semibold text-white ring-1 ring-white/40 transition hover:bg-white/10"
              >
                <Icon name="phone" className="size-4.5" />
                {siteConfig.hotline}
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
