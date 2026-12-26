"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { Icon } from "@/components/icon";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormSuccess, ResetFiltersButton, SelectField, TextField } from "@/components/ui/form-field";
import { formatCurrency, formatDate, formatTime } from "@/lib/format";
import { deleteScheduleAction } from "@/lib/api/staff-schedules-actions";
import type { LichTiemChungResponse, VacXinResponse } from "@/lib/types";
import { Pagination } from "@/components/ui/pagination";
import type { PageInfo } from "@/lib/api/paging";
import { emptyScheduleFilters, type ScheduleFilters } from "@/lib/list-filters";
import { useSyncedList, useUrlFilters } from "@/lib/use-url-filters";

function SlotBar({ schedule }: { schedule: LichTiemChungResponse }) {
  const total = schedule.soLuongDuKien ?? 0;
  const percent = total > 0 ? Math.min(100, Math.round((schedule.soChoDaDangKy / total) * 100)) : 0;
  const full = schedule.soChoConLai === 0;
  return (
    <div className="min-w-32">
      <div className="flex justify-between text-xs">
        <span className={full ? "font-medium text-rose-700" : "text-slate-500"}>
          {full ? "Đã đủ chỗ" : `Còn ${schedule.soChoConLai} chỗ`}
        </span>
        <span className="tabular-nums text-slate-600">
          {schedule.soChoDaDangKy}/{total}
        </span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${full ? "bg-rose-500" : percent >= 80 ? "bg-amber-500" : "bg-teal-600"}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

const iconButton =
  "inline-flex size-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

interface ScheduleListProps {
  schedules: LichTiemChungResponse[];
  info: PageInfo;
  filters: ScheduleFilters;
  vaccines: VacXinResponse[];
  canEdit: boolean;
  canDelete: boolean;
}

export function ScheduleList({ schedules: items, info, filters: initial, vaccines, canEdit, canDelete }: ScheduleListProps) {
  const [schedules, setSchedules] = useSyncedList(items);
  const { filters, setFilter, reset, isDefault, pending } = useUrlFilters(initial, emptyScheduleFilters, ["keyword", "diaDiem"]);
  const [pendingDelete, setPendingDelete] = useState<LichTiemChungResponse | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const visible = schedules;
  const freeSlots = visible.reduce((sum, s) => sum + (s.soChoConLai ?? 0), 0);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    setDeleteError(null);
    const result = await deleteScheduleAction(pendingDelete);
    setDeleting(false);
    if (!result.ok) {
      setDeleteError(result.error.message);
      return;
    }
    setSchedules((prev) => prev.filter((s) => s.maLichTiem !== pendingDelete.maLichTiem));
    setNotice(`Đã xóa lịch tiêm #${pendingDelete.maLichTiem} (${pendingDelete.tenVacXin}).`);
    setPendingDelete(null);
  }

  const closeDialog = useCallback(() => {
    setPendingDelete(null);
    setDeleteError(null);
  }, []);

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_auto_auto]">
          <TextField
            id="loc-tu-khoa"
            label="Tìm kiếm"
            icon="search"
            placeholder="Tên vắc xin, bệnh phòng, địa điểm"
            value={filters.keyword}
            onChange={(e) => setFilter("keyword", e.target.value)}
          />
          <SelectField
            id="loc-vac-xin"
            label="Vắc xin"
            placeholder="Tất cả vắc xin"
            options={vaccines.map((v) => ({ value: String(v.maVacXin), label: v.tenVacXin }))}
            value={filters.maVacXin}
            onChange={(e) => setFilter("maVacXin", e.target.value)}
          />
          <TextField
            id="loc-dia-diem"
            label="Địa điểm"
            icon="mapPin"
            placeholder="vd: Phòng tiêm số 1"
            value={filters.diaDiem}
            onChange={(e) => setFilter("diaDiem", e.target.value)}
          />
          <TextField
            id="loc-tu-ngay"
            label="Từ ngày"
            type="date"
            hint="Bỏ trống: từ hôm nay"
            max={filters.denNgay || undefined}
            value={filters.tuNgay}
            onChange={(e) => setFilter("tuNgay", e.target.value)}
          />
          <TextField
            id="loc-den-ngay"
            label="Đến ngày"
            type="date"
            min={filters.tuNgay || undefined}
            value={filters.denNgay}
            onChange={(e) => setFilter("denNgay", e.target.value)}
          />
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm">
          <p className="text-slate-600">
            <strong className="text-slate-900">{info.totalElements}</strong> buổi tiêm · trên trang này còn{" "}
            <strong className="tabular-nums text-slate-900">{freeSlots}</strong> chỗ trống
          </p>
          <ResetFiltersButton onClick={reset} disabled={isDefault} />
        </div>
      </section>

      <FormSuccess message={notice} />

      <section className={`overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-opacity ${pending ? "opacity-60" : ""}`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3 font-semibold">Thời gian</th>
                <th className="px-3 py-3 font-semibold">Vắc xin</th>
                <th className="px-3 py-3 font-semibold">Địa điểm</th>
                <th className="px-3 py-3 font-semibold">Phụ trách</th>
                <th className="px-3 py-3 font-semibold">Số chỗ</th>
                <th className="px-3 py-3 text-right font-semibold">Giá</th>
                <th className="px-5 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((s) => (
                <tr key={s.maLichTiem} className="transition hover:bg-slate-50/70">
                  <td className="px-5 py-3">
                    <p className="font-semibold tabular-nums text-slate-900">{formatTime(s.thoiGianTiem)}</p>
                    <p className="text-xs tabular-nums text-slate-500">{formatDate(s.thoiGianTiem)}</p>
                  </td>
                  <td className="px-3 py-3">
                    <p className="font-medium text-slate-900">{s.tenVacXin}</p>
                    <p className="max-w-56 truncate text-xs text-slate-500" title={s.phongTriBenh ?? undefined}>
                      {s.phongTriBenh}
                    </p>
                  </td>
                  <td className="px-3 py-3 text-slate-700">{s.diaDiem}</td>
                  <td className="px-3 py-3 text-slate-700">
                    {s.tenNhanVien ?? <span className="text-amber-700">Chưa phân công</span>}
                  </td>
                  <td className="px-3 py-3">
                    <SlotBar schedule={s} />
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-right tabular-nums text-slate-800">
                    {formatCurrency(s.giaBan)}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex justify-end gap-1">
                      <Link href={`/schedules/${s.maLichTiem}`} className={iconButton} title="Xem người đăng ký">
                        <Icon name="users" className="size-4.5" />
                        <span className="sr-only">Xem người đăng ký</span>
                      </Link>
                      {canEdit && (
                        <Link href={`/schedules/${s.maLichTiem}/edit`} className={iconButton} title="Sửa lịch tiêm">
                          <Icon name="pencil" className="size-4.5" />
                          <span className="sr-only">Sửa lịch tiêm</span>
                        </Link>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          className={`${iconButton} hover:bg-rose-50 hover:text-rose-600`}
                          disabled={s.soChoDaDangKy > 0}
                          title={s.soChoDaDangKy > 0 ? "Lịch đã có người đăng ký, không thể xóa" : "Xóa lịch tiêm"}
                          onClick={() => {
                            setNotice(null);
                            setPendingDelete(s);
                          }}
                        >
                          <Icon name="trash" className="size-4.5" />
                          <span className="sr-only">Xóa lịch tiêm</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {visible.length === 0 && (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Icon name="calendar" className="size-6" />
            </div>
            <p className="mt-3 font-medium text-slate-900">Không có lịch tiêm phù hợp</p>
            <p className="mt-1 text-sm text-slate-500">Thử thay đổi bộ lọc hoặc khoảng thời gian.</p>
          </div>
        )}
        {info.totalElements > 0 && <Pagination info={info} label="buổi tiêm" />}
      </section>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Xóa lịch tiêm?"
        confirmLabel="Xóa lịch tiêm"
        loading={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onClose={closeDialog}
      >
        {pendingDelete && (
          <p>
            Lịch tiêm <strong>{pendingDelete.tenVacXin}</strong> lúc {formatTime(pendingDelete.thoiGianTiem)} ngày{" "}
            {formatDate(pendingDelete.thoiGianTiem)} tại {pendingDelete.diaDiem} sẽ bị xóa. Thao tác này không thể
            hoàn tác.
          </p>
        )}
      </ConfirmDialog>
    </div>
  );
}
