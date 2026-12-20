import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icon";
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatNumber,
  formatTime,
  REGISTRATION_STATUS,
} from "@/lib/format";
import type {
  DangKyTiemResponse,
  LichTiemChungResponse,
  ThongKeTongQuanResponse,
  ThongTinDichBenhResponse,
} from "@/lib/types";

export function Card({
  title,
  description,
  action,
  children,
  className = "",
}: {
  title: string;
  description?: string;
  action?: { label: string; href: string };
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
        <div>
          <h2 className="font-semibold text-slate-900">{title}</h2>
          {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
        </div>
        {action && (
          <Link
            href={action.href}
            className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-teal-700 hover:text-teal-800"
          >
            {action.label}
            <Icon name="chevronRight" className="size-4" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

const statTones = {
  teal: "bg-teal-50 text-teal-700",
  sky: "bg-sky-50 text-sky-700",
  amber: "bg-amber-50 text-amber-700",
  emerald: "bg-emerald-50 text-emerald-700",
} as const;

export function StatCard({
  icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: IconName;
  label: string;
  value: string;
  hint: string;
  tone: keyof typeof statTones;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <div className={`flex size-10 items-center justify-center rounded-xl ${statTones[tone]}`}>
          <Icon name={icon} className="size-5" />
        </div>
      </div>
      <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1 text-sm text-slate-500">{hint}</p>
    </div>
  );
}

export function VaccinationChart({ data }: { data: { nhan: string; soMuiTiem: number }[] }) {
  const max = Math.max(...data.map((d) => d.soMuiTiem));
  const ceiling = Math.ceil(max / 250) * 250;
  const ticks = [ceiling, ceiling / 2, 0];
  const lastIndex = data.length - 1;

  return (
    <div className="px-5 pb-5 pt-4">
      <div className="flex gap-3">
        <div className="flex h-64 flex-col justify-between pb-6 text-right text-xs text-slate-400">
          {ticks.map((t) => (
            <span key={t} className="-translate-y-1/2 first:translate-y-0 last:translate-y-0">
              {formatNumber(t)}
            </span>
          ))}
        </div>
        <div className="relative flex-1">
          <div className="absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between" aria-hidden="true">
            {ticks.map((t) => (
              <div key={t} className={`border-t ${t === 0 ? "border-slate-300" : "border-dashed border-slate-100"}`} />
            ))}
          </div>
          <ul className="relative flex h-64 items-end gap-[2px] sm:gap-3" aria-hidden="true">
            {data.map((d, i) => (
              <li key={d.nhan} className="group flex h-full flex-1 flex-col items-center justify-end">
                <div className="relative flex w-full flex-1 items-end justify-center pb-0">
                  <div
                    className="relative w-full max-w-12 cursor-default rounded-t-[4px] bg-teal-600 transition-colors group-hover:bg-teal-700"
                    style={{ height: `${(d.soMuiTiem / ceiling) * 100}%` }}
                  >
                    {i === lastIndex && (
                      <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-semibold text-slate-700 group-hover:invisible">
                        {formatNumber(d.soMuiTiem)}
                      </span>
                    )}
                    <span className="pointer-events-none absolute -top-11 left-1/2 z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-slate-900 px-2.5 py-1.5 text-xs text-white shadow-lg group-hover:block">
                      Tháng {d.nhan.slice(1)}: <strong>{formatNumber(d.soMuiTiem)}</strong> mũi
                    </span>
                  </div>
                </div>
                <span className="mt-2 h-4 text-xs text-slate-500">{d.nhan}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <table className="sr-only">
        <caption>Số mũi tiêm theo tháng</caption>
        <thead>
          <tr>
            <th>Tháng</th>
            <th>Số mũi tiêm</th>
          </tr>
        </thead>
        <tbody>
          {data.map((d) => (
            <tr key={d.nhan}>
              <td>{d.nhan}</td>
              <td>{d.soMuiTiem}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const alertLevels = {
  critical: { icon: "alertCircle", className: "bg-rose-50 text-rose-600", badge: "bg-rose-600" },
  warning: { icon: "alertTriangle", className: "bg-amber-50 text-amber-600", badge: "bg-amber-500" },
  info: { icon: "bell", className: "bg-sky-50 text-sky-600", badge: "bg-sky-600" },
} as const;

export function AlertsPanel({ overview }: { overview: ThongKeTongQuanResponse }) {
  const items: {
    level: keyof typeof alertLevels;
    label: string;
    detail: string;
    count: number;
    href: string;
  }[] = [
    { level: "critical", label: "Vắc xin hết hàng", detail: "Không còn lô sử dụng được", count: overview.soVacXinHetHang, href: "/vaccines" },
    { level: "critical", label: "Lô sắp hết hạn", detail: "Ưu tiên xuất theo FEFO", count: overview.soLoSapHetHan, href: "/inventory" },
    { level: "warning", label: "Lô sắp hết hàng", detail: "Cần lập kế hoạch nhập kho", count: overview.soLoSapHetHang, href: "/inventory" },
    { level: "warning", label: "Nhắc lịch gửi thất bại", detail: "Cần liên hệ khách hàng qua điện thoại", count: overview.soNhacLichThatBai, href: "/reminders" },
    { level: "info", label: "Câu hỏi chưa trả lời", detail: "Tư vấn – hỏi đáp từ khách hàng", count: overview.soCauHoiChuaTraLoi, href: "/consultations" },
    { level: "info", label: "Phản hồi sau tiêm (7 ngày)", detail: "Theo dõi phản ứng sau tiêm", count: overview.soPhanHoiSauTiem7NgayQua, href: "/feedback" },
  ];

  return (
    <ul className="divide-y divide-slate-100">
      {items.map((item) => {
        const level = alertLevels[item.level];
        return (
          <li key={item.label}>
            <Link href={item.href} className="flex items-center gap-3 px-5 py-3 transition hover:bg-slate-50">
              <div className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${level.className}`}>
                <Icon name={level.icon} className="size-4.5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-800">{item.label}</p>
                <p className="truncate text-xs text-slate-500">{item.detail}</p>
              </div>
              <span
                className={`min-w-7 rounded-full px-2 py-0.5 text-center text-xs font-semibold text-white ${
                  item.count > 0 ? level.badge : "bg-slate-300"
                }`}
              >
                {item.count}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function UpcomingSchedules({ schedules }: { schedules: LichTiemChungResponse[] }) {
  return (
    <ul className="divide-y divide-slate-100">
      {schedules.map((s) => {
        const total = s.soLuongDuKien ?? 0;
        const percent = total > 0 ? Math.min(100, Math.round((s.soChoDaDangKy / total) * 100)) : 0;
        const full = s.soChoConLai === 0;
        return (
          <li key={s.maLichTiem} className="flex gap-4 px-5 py-4">
            <div className="flex w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-teal-50 py-2 text-teal-800">
              <span className="text-lg font-bold leading-none">{formatDate(s.thoiGianTiem).slice(0, 2)}</span>
              <span className="mt-1 text-[11px] font-medium">Th {formatDate(s.thoiGianTiem).slice(3, 5)}</span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <p className="font-semibold text-slate-900">{s.tenVacXin}</p>
                <span className="text-xs text-slate-500">· {s.phongTriBenh}</span>
              </div>
              <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Icon name="clock" className="size-3.5" />
                  {formatTime(s.thoiGianTiem)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Icon name="mapPin" className="size-3.5" />
                  {s.diaDiem}
                </span>
                {s.tenNhanVien && (
                  <span className="inline-flex items-center gap-1">
                    <Icon name="stethoscope" className="size-3.5" />
                    {s.tenNhanVien}
                  </span>
                )}
              </div>
              <div className="mt-3 flex items-center gap-3">
                <div
                  className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"
                  role="progressbar"
                  aria-valuenow={s.soChoDaDangKy}
                  aria-valuemin={0}
                  aria-valuemax={total}
                  aria-label={`Đã đăng ký ${s.soChoDaDangKy}/${total} chỗ`}
                >
                  <div
                    className={`h-full rounded-full ${full ? "bg-rose-500" : percent >= 80 ? "bg-amber-500" : "bg-teal-600"}`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
                <span className="shrink-0 text-xs font-medium text-slate-600">
                  {s.soChoDaDangKy}/{total} chỗ
                </span>
                {full && (
                  <span className="shrink-0 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-600/20">
                    Đã đủ chỗ
                  </span>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function StatusBadge({ status }: { status: DangKyTiemResponse["trangThai"] }) {
  const { label, className } = REGISTRATION_STATUS[status];
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${className}`}>
      {label}
    </span>
  );
}

export function RegistrationsTable({ registrations }: { registrations: DangKyTiemResponse[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
            <th className="px-5 py-3 font-semibold">Khách hàng</th>
            <th className="px-3 py-3 font-semibold">Vắc xin</th>
            <th className="px-3 py-3 font-semibold">Lịch tiêm</th>
            <th className="px-3 py-3 text-right font-semibold">Thành tiền</th>
            <th className="px-5 py-3 font-semibold">Trạng thái</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {registrations.map((r) => (
            <tr key={r.maDangKy} className="transition hover:bg-slate-50/70">
              <td className="px-5 py-3">
                <p className="font-medium text-slate-900">{r.tenNguoiDung}</p>
                <p className="whitespace-nowrap text-xs text-slate-500">
                  #{r.maDangKy} · {r.soDienThoai}
                </p>
              </td>
              <td className="px-3 py-3">
                <p className="text-slate-800">{r.tenVacXin}</p>
                <p className="text-xs text-slate-500">{r.soLuong} mũi</p>
              </td>
              <td className="whitespace-nowrap px-3 py-3 text-slate-600">
                <p>{formatDateTime(r.thoiGianTiem)}</p>
                <p className="text-xs text-slate-500">{r.diaDiem}</p>
              </td>
              <td className="whitespace-nowrap px-3 py-3 text-right font-medium tabular-nums text-slate-800">
                {formatCurrency(r.thanhTien)}
              </td>
              <td className="px-5 py-3">
                <StatusBadge status={r.trangThai} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function EpidemicList({
  epidemics,
  className = "p-5 md:grid-cols-3 xl:grid-cols-1",
}: {
  epidemics: ThongTinDichBenhResponse[];
  className?: string;
}) {
  return (
    <ul className={`grid gap-4 ${className}`}>
      {epidemics.map((e) => (
        <li key={e.maDichBenh} className="rounded-xl border border-slate-200 p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex size-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                <Icon name="virus" className="size-4.5" />
              </div>
              <p className="font-semibold text-slate-900">{e.loaiBenhDich}</p>
            </div>
            <span className="text-xs text-slate-400">{formatDate(e.thoiDiemKhaoSat)}</span>
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-sm text-slate-600">
            <Icon name="mapPin" className="size-4 text-slate-400" />
            {e.diaChi}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            Số ca ghi nhận:{" "}
            <span className="font-semibold text-slate-900">{e.soNguoiBiNhiem != null ? formatNumber(e.soNguoiBiNhiem) : "—"}</span>
          </p>
          {e.duongLayNhiem && <p className="mt-1 text-xs text-slate-500">Lây truyền: {e.duongLayNhiem}</p>}
          <div className="mt-3 border-t border-slate-100 pt-3 text-xs">
            {e.tenVacXinPhong ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-teal-700">
                <Icon name="checkCircle" className="size-4" />
                Vắc xin phòng: {e.tenVacXinPhong}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-slate-500">
                <Icon name="alertCircle" className="size-4" />
                Chưa có vắc xin phòng tại trung tâm
              </span>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
