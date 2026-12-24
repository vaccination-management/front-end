"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  compactFieldClass,
  FieldRow,
  FormAlert,
  FormSuccess,
  ResetFiltersButton,
  SelectField,
  TextField,
} from "@/components/ui/form-field";
import { formatDateTime } from "@/lib/format";
import {
  SEND_STATUS,
  type NhacLichTiemResponse,
  type TrangThaiGui,
} from "@/lib/reminders";
import { deleteReminderAction, sendReminderAction } from "@/lib/api/staff-care-actions";
import type { NguoiDungResponse } from "@/lib/types";
import type { PageInfo } from "@/lib/api/paging";
import { Pagination } from "@/components/ui/pagination";
import { emptyReminderFilters, REMINDER_STATUSES, type ReminderFilters } from "@/lib/list-filters";
import { useSyncedList, useUrlFilters } from "@/lib/use-url-filters";

const iconButton =
  "inline-flex size-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

export function SendStatusBadge({ status }: { status: TrangThaiGui }) {
  const s = SEND_STATUS[status];
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${s.className}`}>
      {s.label}
    </span>
  );
}

interface ReminderListProps {
  reminders: NhacLichTiemResponse[];
  info: PageInfo;
  counts: Record<TrangThaiGui | "ALL", number>;
  filters: ReminderFilters;
  customers: NguoiDungResponse[];
}

export function ReminderList({ reminders: items, info, counts, filters: initial, customers }: ReminderListProps) {
  const [reminders, setReminders] = useSyncedList(items);
  const { filters, setFilter, reset, isDefault, pending } = useUrlFilters(initial, emptyReminderFilters, ["keyword"]);
  const router = useRouter();
  const [busyId, setBusyId] = useState<number | null>(null);
  const [pendingDelete, setPendingDelete] = useState<NhacLichTiemResponse | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const phoneOf = useMemo(() => new Map(customers.map((c) => [c.maNguoiDung, c.soDienThoai])), [customers]);

  async function send(reminder: NhacLichTiemResponse) {
    setBusyId(reminder.maNhacLich);
    setNotice(null);
    setError(null);
    const result = await sendReminderAction(reminder);
    setBusyId(null);
    if (!result.ok) {
      setError(result.error.message);
      return;
    }
    setReminders((prev) => prev.map((r) => (r.maNhacLich === reminder.maNhacLich ? result.data : r)));
    if (result.data.trangThaiGui === "DA_GUI") setNotice(`Đã gửi email nhắc lịch tới ${result.data.email}.`);
    else setError(`Gửi nhắc lịch cho ${reminder.tenNguoiDung} thất bại: ${result.data.loiGui}`);
  }

  const closeDialog = useCallback(() => setPendingDelete(null), []);

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    const result = await deleteReminderAction(pendingDelete);
    setDeleting(false);
    if (!result.ok) return;
    setReminders((prev) => prev.filter((r) => r.maNhacLich !== pendingDelete.maNhacLich));
    setNotice(`Đã xóa nhắc lịch NL-${pendingDelete.maNhacLich} của ${pendingDelete.tenNguoiDung}.`);
    setPendingDelete(null);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <FieldRow>
          <div className="w-full sm:min-w-64 sm:flex-1">
            <TextField
              id="nl-tu-khoa"
              label="Khách hàng"
              icon="search"
              placeholder="Họ tên, số điện thoại hoặc email nhận"
              value={filters.keyword}
              onChange={(e) => setFilter("keyword", e.target.value)}
            />
          </div>
          <div className="w-full sm:w-52">
            <SelectField
              id="nl-nguon"
              label="Nguồn tạo"
              placeholder="Tất cả"
              options={[
                { value: "tu-dong", label: "Hệ thống tự tạo" },
                { value: "nhan-vien", label: "Nhân viên tạo" },
              ]}
              value={filters.nguon}
              onChange={(e) => setFilter("nguon", e.target.value as ReminderFilters["nguon"])}
            />
          </div>
          <div className={compactFieldClass}>
            <TextField
              id="nl-tu-ngay"
              label="Gửi từ ngày"
              type="date"
              max={filters.denNgay || undefined}
              value={filters.tuNgay}
              onChange={(e) => setFilter("tuNgay", e.target.value)}
            />
          </div>
          <div className={compactFieldClass}>
            <TextField
              id="nl-den-ngay"
              label="Đến ngày"
              type="date"
              min={filters.tuNgay || undefined}
              value={filters.denNgay}
              onChange={(e) => setFilter("denNgay", e.target.value)}
            />
          </div>
        </FieldRow>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc theo trạng thái gửi">
            <button
              type="button"
              onClick={() => setFilter("trangThaiGui", "")}
              aria-pressed={filters.trangThaiGui === ""}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition ${
                filters.trangThaiGui === "" ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Tất cả <span className="tabular-nums opacity-80">{counts.ALL}</span>
            </button>
            {REMINDER_STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setFilter("trangThaiGui", s)}
                aria-pressed={filters.trangThaiGui === s}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition ${
                  filters.trangThaiGui === s ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {SEND_STATUS[s].label} <span className="tabular-nums opacity-80">{counts[s]}</span>
              </button>
            ))}
          </div>
          <ResetFiltersButton onClick={reset} disabled={isDefault} />
        </div>
      </section>

      <FormSuccess message={notice} />
      <FormAlert message={error} />

      <section
        className={`overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-opacity ${pending ? "opacity-60" : ""}`}
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3 font-semibold">Khách hàng</th>
                <th className="px-3 py-3 font-semibold">Email nhận</th>
                <th className="px-3 py-3 font-semibold">Thời gian gửi</th>
                <th className="px-3 py-3 font-semibold">Nguồn</th>
                <th className="px-3 py-3 font-semibold">Trạng thái</th>
                <th className="px-5 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {reminders.map((r) => {
                const sent = r.trangThaiGui === "DA_GUI";
                const phone = phoneOf.get(r.maNguoiDung);
                return (
                  <tr key={r.maNhacLich} className="align-top transition hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <Link href={`/reminders/${r.maNhacLich}`} className="font-medium text-slate-900 hover:text-teal-700">
                        {r.tenNguoiDung}
                      </Link>
                      <p className="text-xs tabular-nums text-slate-500">
                        NL-{r.maNhacLich}
                        {phone && ` · ${phone}`}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-slate-700">
                      {r.email ?? <span className="text-rose-600">Chưa có email</span>}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-700">
                      {formatDateTime(r.thoiGianGui)}
                      {r.thoiGianDaGui && (
                        <p className="text-xs text-slate-500">Đã gửi {formatDateTime(r.thoiGianDaGui)}</p>
                      )}
                    </td>
                    <td className="px-3 py-3 text-slate-600">
                      {r.tuDong ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Icon name="clock" className="size-4 text-slate-400" />
                          Tự động
                        </span>
                      ) : (
                        (r.tenNhanVien ?? "Nhân viên")
                      )}
                    </td>
                    <td className="max-w-64 px-3 py-3">
                      <SendStatusBadge status={r.trangThaiGui} />
                      {r.loiGui && <p className="mt-1 text-xs text-rose-600">{r.loiGui}</p>}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          className={`${iconButton} hover:bg-teal-50 hover:text-teal-700`}
                          title={sent ? "Đã gửi, không thể gửi lại" : "Gửi ngay"}
                          disabled={sent || busyId !== null}
                          onClick={() => send(r)}
                        >
                          <Icon
                            name={busyId === r.maNhacLich ? "loader" : "mail"}
                            className={`size-4.5 ${busyId === r.maNhacLich ? "animate-spin" : ""}`}
                          />
                          <span className="sr-only">Gửi ngay</span>
                        </button>
                        {sent ? (
                          <span className={`${iconButton} cursor-not-allowed opacity-40`} title="Đã gửi, không thể sửa">
                            <Icon name="pencil" className="size-4.5" />
                          </span>
                        ) : (
                          <Link href={`/reminders/${r.maNhacLich}/edit`} className={iconButton} title="Sửa nhắc lịch">
                            <Icon name="pencil" className="size-4.5" />
                            <span className="sr-only">Sửa nhắc lịch</span>
                          </Link>
                        )}
                        <button
                          type="button"
                          className={`${iconButton} hover:bg-rose-50 hover:text-rose-600`}
                          title="Xóa nhắc lịch"
                          onClick={() => {
                            setNotice(null);
                            setError(null);
                            setPendingDelete(r);
                          }}
                        >
                          <Icon name="trash" className="size-4.5" />
                          <span className="sr-only">Xóa nhắc lịch</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {reminders.length === 0 && (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Icon name="bell" className="size-6" />
            </div>
            <p className="mt-3 font-medium text-slate-900">Không có nhắc lịch phù hợp</p>
            <p className="mt-1 text-sm text-slate-500">Thử đổi trạng thái hoặc khoảng ngày gửi.</p>
          </div>
        )}
      {info.totalElements > 0 && <Pagination info={info} label="nhắc lịch" />}
      </section>

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Xóa nhắc lịch?"
        confirmLabel="Xóa nhắc lịch"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={closeDialog}
      >
        <p>
          Nhắc lịch NL-{pendingDelete?.maNhacLich} của <strong>{pendingDelete?.tenNguoiDung}</strong>
          {pendingDelete?.trangThaiGui === "CHO_GUI" ? " sẽ không được gửi nữa." : " sẽ bị ẩn khỏi danh sách."}
        </p>
      </ConfirmDialog>
    </div>
  );
}
