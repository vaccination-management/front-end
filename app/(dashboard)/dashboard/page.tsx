import type { Metadata } from "next";
import Link from "next/link";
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
import { formatCompactCurrency, formatDateTime, formatNumber } from "@/lib/format";
import {
  mockEpidemics,
  mockOverview,
  mockPendingRegistrations,
  mockUpcomingSchedules,
  mockVaccinationTrend,
} from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Bảng điều khiển",
};

export default function HomePage() {
  const overview = mockOverview;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tổng quan hoạt động</h1>
          <p className="mt-1 text-sm text-slate-500">
            Số liệu cập nhật lúc {formatDateTime(overview.thoiDiem)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/schedules"
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50"
          >
            <Icon name="calendar" className="size-4" />
            Tạo lịch tiêm
          </Link>
          <Link
            href="/registrations"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
          >
            <Icon name="plus" className="size-4" />
            Đăng ký tiêm mới
          </Link>
        </div>
      </div>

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
          <VaccinationChart data={mockVaccinationTrend} />
        </Card>
        <Card title="Cần xử lý" description="Cảnh báo kho, nhắc lịch và chăm sóc khách hàng">
          <AlertsPanel overview={overview} />
        </Card>
      </div>

      <Card
        title="Đăng ký tiêm gần đây"
        description="Ưu tiên xác nhận các đăng ký đang chờ"
        action={{ label: "Quản lý đăng ký", href: "/registrations" }}
      >
        <RegistrationsTable registrations={mockPendingRegistrations} />
      </Card>

      <div className="grid gap-6 xl:grid-cols-5">
        <Card
          className="xl:col-span-3"
          title="Lịch tiêm sắp tới"
          description="Các buổi tiêm trong 7 ngày tới"
          action={{ label: "Tất cả", href: "/schedules" }}
        >
          <UpcomingSchedules schedules={mockUpcomingSchedules} />
        </Card>
        <Card
          className="xl:col-span-2"
          title="Thông tin dịch bệnh"
          description="Tình hình dịch bệnh mới khảo sát"
          action={{ label: "Chi tiết", href: "/epidemics" }}
        >
          <EpidemicList epidemics={mockEpidemics} />
        </Card>
      </div>
    </div>
  );
}
