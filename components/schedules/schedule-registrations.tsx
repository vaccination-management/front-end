import { StatusBadge } from "@/components/dashboard/widgets";
import { Icon } from "@/components/icon";
import { formatDate, formatDateTime, GENDER_LABELS, REGISTRATION_STATUS } from "@/lib/format";
import type { DangKyTheoLichResponse, TrangThaiDangKy } from "@/lib/types";

export function RegistrationStatusSummary({ registrations }: { registrations: DangKyTheoLichResponse[] }) {
  const counts = registrations.reduce<Partial<Record<TrangThaiDangKy, number>>>((acc, r) => {
    acc[r.trangThai] = (acc[r.trangThai] ?? 0) + 1;
    return acc;
  }, {});
  const statuses = Object.keys(REGISTRATION_STATUS) as TrangThaiDangKy[];
  return (
    <div className="flex flex-wrap gap-2">
      {statuses.map((status) => (
        <span
          key={status}
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${REGISTRATION_STATUS[status].className}`}
        >
          {REGISTRATION_STATUS[status].label}
          <strong className="tabular-nums">{counts[status] ?? 0}</strong>
        </span>
      ))}
    </div>
  );
}

export function ScheduleRegistrationsTable({ registrations }: { registrations: DangKyTheoLichResponse[] }) {
  if (registrations.length === 0) {
    return (
      <div className="flex flex-col items-center px-5 py-12 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <Icon name="users" className="size-6" />
        </div>
        <p className="mt-3 font-medium text-slate-900">Chưa có người đăng ký</p>
        <p className="mt-1 text-sm text-slate-500">Danh sách sẽ hiển thị khi khách hàng đăng ký buổi tiêm này.</p>
      </div>
    );
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[820px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
            <th className="px-5 py-3 font-semibold">Khách hàng</th>
            <th className="px-3 py-3 font-semibold">Ngày sinh</th>
            <th className="px-3 py-3 font-semibold">Liên hệ</th>
            <th className="px-3 py-3 font-semibold">Ngày đăng ký</th>
            <th className="px-3 py-3 text-right font-semibold">Số mũi</th>
            <th className="px-5 py-3 font-semibold">Trạng thái</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {registrations.map((r) => (
            <tr key={r.maDangKy} className="transition hover:bg-slate-50/70">
              <td className="px-5 py-3">
                <p className="font-medium text-slate-900">{r.hoTen}</p>
                <p className="text-xs text-slate-500">
                  #{r.maDangKy}
                  {r.gioiTinh && ` · ${GENDER_LABELS[r.gioiTinh]}`}
                  {r.nguoiGiamHo && ` · Giám hộ: ${r.nguoiGiamHo}`}
                </p>
              </td>
              <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-700">{formatDate(r.ngaySinh)}</td>
              <td className="px-3 py-3">
                <p className="whitespace-nowrap tabular-nums text-slate-700">{r.soDienThoai ?? "—"}</p>
                {r.email && <p className="text-xs text-slate-500">{r.email}</p>}
              </td>
              <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-600">{formatDateTime(r.ngayDangKy)}</td>
              <td className="px-3 py-3 text-right tabular-nums text-slate-800">{r.soLuong}</td>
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
