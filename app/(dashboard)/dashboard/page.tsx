import type { Metadata } from "next";
import Link from "next/link";
import { getNavGroupsForRole } from "@/components/dashboard/nav-items";
import { Icon } from "@/components/icon";
import {
  AlertsPanel,
  Card,
  EpidemicList,
  RegistrationsTable,
  StatCard,
  UpcomingSchedules,
  VaccinationChart,
} from "@/components/dashboard/widgets";
import { formatCompactCurrency, formatDateTime, formatNumber, ROLE_LABELS } from "@/lib/format";
import {
  getMonthlyShots,
  getOverview,
  getPendingRegistrations,
  getPublicEpidemics,
  getUpcomingSchedules,
  localToday,
} from "@/lib/api/staff-finance";
import type { ThongKeTongQuanResponse, VaiTro } from "@/lib/types";
import { requireStaff } from "@/lib/auth/session";
import { canWriteSchedules } from "@/lib/schedule-permissions";

export const metadata: Metadata = {
  title: "Bảng điều khiển",
};

const REGISTRATION_ROLES: VaiTro[] = ["ADMIN", "NV_Y_TE", "NV_HO_TRO"];
const VACCINATION_STATS_ROLES: VaiTro[] = ["ADMIN", "NV_Y_TE", "NV_TAI_CHINH"];

export default async function HomePage() {
  const account = await requireStaff();
  const role = account.tenVaiTro;
  const isAdmin = role === "ADMIN";
  const canRegister = REGISTRATION_ROLES.includes(role);
  const canSeeVaccinationStats = VACCINATION_STATS_ROLES.includes(role);
  const today = await localToday();
  const weekAhead = new Date(Number(today.slice(0, 4)), Number(today.slice(5, 7)) - 1, Number(today.slice(8, 10)) + 8);
  const weekLimit = `${weekAhead.getFullYear()}-${String(weekAhead.getMonth() + 1).padStart(2, "0")}-${String(weekAhead.getDate()).padStart(2, "0")}`;
  const [overview, trend, pending, schedules, epidemics] = await Promise.all([
    isAdmin ? getOverview() : Promise.resolve(null),
    canSeeVaccinationStats ? getMonthlyShots() : Promise.resolve([]),
    canRegister ? getPendingRegistrations() : Promise.resolve([]),
    getUpcomingSchedules(),
    getPublicEpidemics(),
  ]);
  const upcoming = schedules.filter((s) => s.thoiGianTiem.slice(0, 10) < weekLimit);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{isAdmin ? "Tổng quan hoạt động" : `Xin chào, ${account.hoTen}`}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {isAdmin
              ? `Số liệu cập nhật lúc ${formatDateTime(overview?.thoiDiem)}`
              : `${ROLE_LABELS[role]} · các chức năng bạn được sử dụng`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canWriteSchedules(role) && (
            <Link
              href="/schedules/new"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              <Icon name="calendar" className="size-4" />
              Tạo lịch tiêm
            </Link>
          )}
          {canRegister && (
            <Link
              href="/registrations/new"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
            >
              <Icon name="plus" className="size-4" />
              Đăng ký tiêm mới
            </Link>
          )}
        </div>
      </div>

      {overview ? <AdminOverview overview={overview} trend={trend} /> : <StaffShortcuts role={role} />}

      {canSeeVaccinationStats && !isAdmin && (
        <Card
          title="Số mũi tiêm theo tháng"
          description="6 tháng gần nhất"
          action={{ label: "Xem thống kê", href: "/statistics" }}
        >
          <VaccinationChart data={trend} />
        </Card>
      )}

      {canRegister && (
        <Card
          title="Đăng ký tiêm gần đây"
          description="Ưu tiên xác nhận các đăng ký đang chờ"
          action={{ label: "Quản lý đăng ký", href: "/registrations" }}
        >
          <RegistrationsTable registrations={pending} />
        </Card>
      )}

      <div className="grid gap-6 xl:grid-cols-5">
        <Card
          className="xl:col-span-3"
          title="Lịch tiêm sắp tới"
          description="Các buổi tiêm trong 7 ngày tới"
          action={{ label: "Tất cả", href: "/schedules" }}
        >
          <UpcomingSchedules schedules={upcoming} />
        </Card>
        <Card
          className="xl:col-span-2"
          title="Thông tin dịch bệnh"
          description="Tình hình dịch bệnh mới khảo sát"
          action={{ label: "Chi tiết", href: "/epidemics" }}
        >
          <EpidemicList epidemics={epidemics.slice(0, 3)} />
        </Card>
      </div>
    </div>
  );
}

function AdminOverview({
  overview,
  trend,
}: {
  overview: ThongKeTongQuanResponse;
  trend: { nhan: string; soMuiTiem: number }[];
}) {
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon="syringe"
          tone="teal"
          label="Mũi tiêm hôm nay"
          value={formatNumber(overview.soMuiTiemHomNay)}
          hint={`${formatNumber(overview.soMuiTiemThangNay)} mũi trong tháng này`}
        />
        <StatCard
          icon="clipboardCheck"
          tone="amber"
          label="Đăng ký chờ xác nhận"
          value={formatNumber(overview.soDangKyChoXacNhan)}
          hint={`${formatNumber(overview.soDangKyDaXacNhan)} đăng ký đã xác nhận`}
        />
        <StatCard
          icon="calendar"
          tone="sky"
          label="Lịch tiêm 7 ngày tới"
          value={formatNumber(overview.soLichTiem7NgayToi)}
          hint="Buổi tiêm đã lên lịch"
        />
        <StatCard
          icon="wallet"
          tone="emerald"
          label="Doanh thu hôm nay"
          value={formatCompactCurrency(overview.doanhThuHomNay)}
          hint={`Tháng này: ${formatCompactCurrency(overview.doanhThuThangNay)}`}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { icon: "users" as const, label: "Khách hàng", value: overview.soKhachHang },
          { icon: "stethoscope" as const, label: "Nhân viên", value: overview.soNhanVien },
          { icon: "vial" as const, label: "Loại vắc xin", value: overview.soVacXin },
        ].map((item) => (
          <div
            key={item.label}
            className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm"
          >
            <div className="flex size-10 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <Icon name={item.icon} className="size-5" />
            </div>
            <div>
              <p className="text-sm text-slate-500">{item.label}</p>
              <p className="text-xl font-bold tabular-nums text-slate-900">{formatNumber(item.value)}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card
          className="lg:col-span-2"
          title="Số mũi tiêm theo tháng"
          description="6 tháng gần nhất"
          action={{ label: "Xem thống kê", href: "/statistics" }}
        >
          <VaccinationChart data={trend} />
        </Card>
        <Card title="Cần xử lý" description="Cảnh báo kho, nhắc lịch và chăm sóc khách hàng">
          <AlertsPanel overview={overview} />
        </Card>
      </div>
    </>
  );
}

function StaffShortcuts({ role }: { role: VaiTro }) {
  const items = getNavGroupsForRole(role)
    .flatMap((g) => g.items)
    .filter((item) => item.href !== "/dashboard");
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <li key={item.href}>
          <Link
            href={item.href}
            className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm transition hover:border-teal-300 hover:bg-teal-50/40"
          >
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Icon name={item.icon} className="size-5" />
            </div>
            <span className="font-medium text-slate-900">{item.label}</span>
            <Icon name="chevronRight" className="ml-auto size-4 text-slate-400" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
