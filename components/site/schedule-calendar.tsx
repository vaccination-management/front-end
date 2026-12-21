"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { SelectField } from "@/components/ui/form-field";
import { formatDate, formatTime } from "@/lib/format";
import type { LichTiemChungResponse, VacXinResponse } from "@/lib/types";
import { useDefaultToday, useTodayIso } from "@/lib/use-today";

const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const pad = (n: number) => String(n).padStart(2, "0");

function monthKeyOf(isoDate: string) {
  return isoDate.slice(0, 7);
}

function shiftMonth(monthKey: string, delta: number) {
  const [y, m] = monthKey.split("-").map(Number);
  const total = y * 12 + (m - 1) + delta;
  return `${Math.floor(total / 12)}-${pad((total % 12) + 1)}`;
}

function monthCells(monthKey: string): (string | null)[] {
  const [y, m] = monthKey.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const offset = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const cells: (string | null)[] = Array.from({ length: offset }, () => null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(`${monthKey}-${pad(d)}`);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function monthLabel(monthKey: string) {
  const [y, m] = monthKey.split("-");
  return `Tháng ${Number(m)}, ${y}`;
}

interface SessionCardProps {
  s: LichTiemChungResponse;
  registerHref: string;
  scheduleParam?: string;
}

function SessionCard({ s, registerHref, scheduleParam }: SessionCardProps) {
  const total = s.soLuongDuKien ?? 0;
  const percent = total > 0 ? Math.round((s.soChoDaDangKy / total) * 100) : 0;
  const full = s.soChoConLai === 0;
  return (
    <li className="flex gap-5 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex w-16 shrink-0 flex-col items-center justify-center self-start rounded-xl bg-teal-50 py-3 text-teal-800">
        <span className="text-lg font-bold leading-none tabular-nums">{formatTime(s.thoiGianTiem)}</span>
        <span className="mt-1 text-[11px] font-medium">{formatDate(s.thoiGianTiem).slice(0, 5)}</span>
      </div>
      <div className="min-w-0 flex-1">
        <Link href={`/vaccines/${s.maVacXin}`} className="font-semibold text-slate-900 hover:text-teal-700">
          {s.tenVacXin}
        </Link>
        <p className="text-sm text-slate-500">{s.phongTriBenh}</p>
        <div className="mt-2 space-y-1 text-sm text-slate-600">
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
              <span className="tabular-nums">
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
              href={scheduleParam ? `${registerHref}?${scheduleParam}=${s.maLichTiem}` : registerHref}
              className="inline-flex h-9 items-center rounded-lg border border-teal-700 px-3.5 text-sm font-semibold text-teal-800 transition hover:bg-teal-700 hover:text-white"
            >
              Đăng ký
            </Link>
          )}
        </div>
      </div>
    </li>
  );
}

interface ScheduleCalendarProps {
  schedules: LichTiemChungResponse[];
  vaccines: VacXinResponse[];
  registerHref: string;
  /** Khi có, nút "Đăng ký" gửi kèm mã đợt tiêm qua tham số này để điền sẵn form. */
  scheduleParam?: string;
}

export function ScheduleCalendar({ schedules, vaccines, registerHref, scheduleParam }: ScheduleCalendarProps) {
  const today = useTodayIso();
  const [selected, setSelected] = useState("");
  const [viewMonth, setViewMonth] = useState("");
  const [vaccineId, setVaccineId] = useState("");

  const applyToday = useCallback((value: string) => {
    setSelected(value);
    setViewMonth(monthKeyOf(value));
  }, []);
  useDefaultToday(selected, applyToday);

  const upcoming = useMemo(
    () =>
      schedules
        .filter((s) => (!today || s.thoiGianTiem.slice(0, 10) >= today) && (!vaccineId || String(s.maVacXin) === vaccineId))
        .sort((a, b) => a.thoiGianTiem.localeCompare(b.thoiGianTiem)),
    [schedules, today, vaccineId],
  );
  const byDay = useMemo(() => {
    const map = new Map<string, LichTiemChungResponse[]>();
    for (const s of upcoming) map.set(s.thoiGianTiem.slice(0, 10), [...(map.get(s.thoiGianTiem.slice(0, 10)) ?? []), s]);
    return map;
  }, [upcoming]);

  const daySessions = selected ? (byDay.get(selected) ?? []) : [];
  const nextAfter = upcoming.find((s) => s.thoiGianTiem.slice(0, 10) > selected);

  function pick(day: string) {
    setSelected(day);
    setViewMonth(monthKeyOf(day));
  }

  if (!today || !viewMonth) {
    return <div className="mt-10 h-96 animate-pulse rounded-2xl bg-slate-100" aria-hidden="true" />;
  }

  const cells = monthCells(viewMonth);
  const canGoBack = viewMonth > monthKeyOf(today);

  return (
    <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <div className="space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => setViewMonth((m) => shiftMonth(m, -1))}
              disabled={!canGoBack}
              aria-label="Tháng trước"
              className="flex size-9 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
            >
              <Icon name="chevronRight" className="size-5 rotate-180" />
            </button>
            <p className="font-semibold text-slate-900" aria-live="polite">
              {monthLabel(viewMonth)}
            </p>
            <button
              type="button"
              onClick={() => setViewMonth((m) => shiftMonth(m, 1))}
              aria-label="Tháng sau"
              className="flex size-9 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100"
            >
              <Icon name="chevronRight" className="size-5" />
            </button>
          </div>
          <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-400">
            {WEEKDAYS.map((d) => (
              <span key={d} className="py-1">
                {d}
              </span>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1" role="grid" aria-label={monthLabel(viewMonth)}>
            {cells.map((day, i) => {
              if (!day) return <span key={`empty-${i}`} />;
              const past = day < today;
              const count = byDay.get(day)?.length ?? 0;
              const isSelected = day === selected;
              const isToday = day === today;
              return (
                <button
                  key={day}
                  type="button"
                  disabled={past}
                  onClick={() => pick(day)}
                  aria-pressed={isSelected}
                  aria-label={`${formatDate(day)}${count ? `, ${count} buổi tiêm` : ""}`}
                  className={`relative flex aspect-square flex-col items-center justify-center rounded-lg text-sm tabular-nums transition ${
                    isSelected
                      ? "bg-teal-700 font-semibold text-white"
                      : past
                        ? "cursor-not-allowed text-slate-300"
                        : count
                          ? "bg-teal-50 font-semibold text-teal-900 hover:bg-teal-100"
                          : "text-slate-700 hover:bg-slate-100"
                  } ${isToday && !isSelected ? "ring-1 ring-teal-600" : ""}`}
                >
                  {Number(day.slice(8))}
                  {count > 0 && (
                    <span
                      className={`absolute bottom-1 size-1.5 rounded-full ${isSelected ? "bg-white" : "bg-teal-600"}`}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-teal-600" /> Có buổi tiêm
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-3 rounded ring-1 ring-teal-600" /> Hôm nay
            </span>
          </div>
        </div>
        <SelectField
          id="lich-vac-xin"
          label="Lọc theo vắc xin"
          icon="vial"
          placeholder="Tất cả vắc xin"
          options={vaccines.map((v) => ({ value: String(v.maVacXin), label: v.tenVacXin }))}
          value={vaccineId}
          onChange={(e) => setVaccineId(e.target.value)}
        />
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-lg font-semibold text-slate-900">
            Buổi tiêm ngày {formatDate(selected)}
            {selected === today && <span className="ml-2 text-sm font-normal text-slate-500">(hôm nay)</span>}
          </h3>
          <span className="text-sm text-slate-500">{daySessions.length} buổi tiêm</span>
        </div>
        {daySessions.length > 0 ? (
          <ul className="mt-4 grid gap-5 xl:grid-cols-2">
            {daySessions.map((s) => (
              <SessionCard key={s.maLichTiem} s={s} registerHref={registerHref} scheduleParam={scheduleParam} />
            ))}
          </ul>
        ) : (
          <div className="mt-4 flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Icon name="calendar" className="size-6" />
            </div>
            <p className="mt-3 font-medium text-slate-900">Không có buổi tiêm trong ngày này</p>
            {nextAfter ? (
              <button
                type="button"
                onClick={() => pick(nextAfter.thoiGianTiem.slice(0, 10))}
                className="mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white transition hover:bg-teal-800"
              >
                Xem buổi gần nhất: {formatDate(nextAfter.thoiGianTiem)}
                <Icon name="arrowRight" className="size-4" />
              </button>
            ) : (
              <p className="mt-1 text-sm text-slate-500">Chưa có buổi tiêm nào được lên lịch sau ngày này.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
