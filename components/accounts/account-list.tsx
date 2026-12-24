"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { Icon } from "@/components/icon";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FieldRow, FormSuccess, ResetFiltersButton, SelectField, TextField } from "@/components/ui/form-field";
import {
  ACCOUNT_MESSAGES,
  CUSTOMER_ROLE,
  roleBadge,
  roleLabel,
  type AccountItem,
  type RoleItem,
} from "@/lib/accounts";
import { updateAccountRoleAction, updateAccountStatusAction } from "@/lib/api/staff-people-actions";
import { ACCOUNT_STATUS } from "@/lib/format";
import type { TrangThaiTaiKhoan } from "@/lib/types";

const iconButton =
  "inline-flex size-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

interface Filters {
  keyword: string;
  vaiTro: string;
  loai: "" | "nhan-vien" | "khach-hang";
  trangThai: TrangThaiTaiKhoan | "";
}

const emptyFilters: Filters = { keyword: "", vaiTro: "", loai: "", trangThai: "" };
const statuses = Object.keys(ACCOUNT_STATUS) as TrangThaiTaiKhoan[];

interface AccountListProps {
  accounts: AccountItem[];
  roles: RoleItem[];
  onChange: (accounts: AccountItem[]) => void;
  currentAccountId: number;
}

export function AccountList({ accounts, roles, onChange, currentAccountId }: AccountListProps) {
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [statusTarget, setStatusTarget] = useState<AccountItem | null>(null);
  const [roleTarget, setRoleTarget] = useState<AccountItem | null>(null);
  const [roleId, setRoleId] = useState("");
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const setFilter = useCallback(
    <K extends keyof Filters>(field: K, value: Filters[K]) => setFilters((prev) => ({ ...prev, [field]: value })),
    [],
  );
  const isDefault = (Object.keys(emptyFilters) as (keyof Filters)[]).every((k) => filters[k] === emptyFilters[k]);

  const inScope = useMemo(() => {
    const k = filters.keyword.trim().toLowerCase().replace(/\s/g, "");
    return accounts.filter((a) => {
      if (
        k &&
        ![a.tenDangNhap, a.email, a.hoTen, a.soDienThoai].some((v) => v?.toLowerCase().replace(/\s/g, "").includes(k))
      )
        return false;
      if (filters.vaiTro && a.tenVaiTro !== filters.vaiTro) return false;
      if (filters.loai === "nhan-vien" && a.maNhanVien == null) return false;
      if (filters.loai === "khach-hang" && a.maNguoiDung == null) return false;
      return true;
    });
  }, [accounts, filters.keyword, filters.vaiTro, filters.loai]);
  const visible = filters.trangThai ? inScope.filter((a) => a.trangThai === filters.trangThai) : inScope;

  const closeStatus = useCallback(() => {
    setStatusTarget(null);
    setDialogError(null);
  }, []);
  const closeRole = useCallback(() => {
    setRoleTarget(null);
    setDialogError(null);
  }, []);

  function replace(updated: AccountItem) {
    onChange(accounts.map((a) => (a.maTaiKhoan === updated.maTaiKhoan ? updated : a)));
  }

  async function confirmStatus() {
    if (!statusTarget) return;
    const next: TrangThaiTaiKhoan = statusTarget.trangThai === "HOAT_DONG" ? "BI_KHOA" : "HOAT_DONG";
    setBusy(true);
    setDialogError(null);
    const result = await updateAccountStatusAction(statusTarget, next);
    setBusy(false);
    if (!result.ok) {
      setDialogError(result.error.message);
      return;
    }
    replace(result.data);
    setNotice(
      next === "BI_KHOA"
        ? `Đã khóa tài khoản ${result.data.tenDangNhap} và đăng xuất khỏi mọi thiết bị.`
        : `Đã mở khóa tài khoản ${result.data.tenDangNhap}.`,
    );
    setStatusTarget(null);
  }

  async function confirmRole() {
    if (!roleTarget) return;
    const role = roles.find((r) => String(r.maVaiTro) === roleId);
    if (!role) {
      setDialogError("Vui lòng chọn vai trò mới");
      return;
    }
    setBusy(true);
    setDialogError(null);
    const result = await updateAccountRoleAction(roleTarget, role);
    setBusy(false);
    if (!result.ok) {
      setDialogError(result.error.message);
      return;
    }
    replace(result.data);
    setNotice(
      `Đã đổi vai trò của ${result.data.tenDangNhap} thành ${roleLabel(role.tenVaiTro)}. Người dùng cần đăng nhập lại.`,
    );
    setRoleTarget(null);
  }

  const roleOptions = (account: AccountItem) =>
    roles
      .filter((r) => (account.maNguoiDung != null ? r.tenVaiTro === CUSTOMER_ROLE : r.tenVaiTro !== CUSTOMER_ROLE))
      .map((r) => ({
        value: String(r.maVaiTro),
        label: `${roleLabel(r.tenVaiTro)} (${r.tenVaiTro})`,
        disabled: r.maVaiTro === account.maVaiTro,
      }));

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <FieldRow>
          <div className="w-full sm:min-w-64 sm:flex-1">
            <TextField
              id="tk-tu-khoa"
              label="Tìm tài khoản"
              icon="search"
              placeholder="Tên đăng nhập, email, họ tên, số điện thoại"
              value={filters.keyword}
              onChange={(e) => setFilter("keyword", e.target.value)}
            />
          </div>
          <div className="w-full sm:w-52">
            <SelectField
              id="tk-loai"
              label="Loại tài khoản"
              placeholder="Tất cả"
              options={[
                { value: "nhan-vien", label: "Nhân viên" },
                { value: "khach-hang", label: "Khách hàng" },
              ]}
              value={filters.loai}
              onChange={(e) => setFilter("loai", e.target.value as Filters["loai"])}
            />
          </div>
          <div className="w-full sm:w-60">
            <SelectField
              id="tk-vai-tro"
              label="Vai trò"
              placeholder="Tất cả vai trò"
              options={roles.map((r) => ({ value: r.tenVaiTro, label: roleLabel(r.tenVaiTro) }))}
              value={filters.vaiTro}
              onChange={(e) => setFilter("vaiTro", e.target.value)}
            />
          </div>
        </FieldRow>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc theo trạng thái">
            {[{ value: "" as const, label: "Tất cả", count: inScope.length }, ...statuses.map((s) => ({
              value: s,
              label: ACCOUNT_STATUS[s].label,
              count: inScope.filter((a) => a.trangThai === s).length,
            }))].map((t) => (
              <button
                key={t.value || "all"}
                type="button"
                onClick={() => setFilter("trangThai", t.value)}
                aria-pressed={filters.trangThai === t.value}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition ${
                  filters.trangThai === t.value
                    ? "bg-teal-700 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {t.label} <span className="tabular-nums opacity-80">{t.count}</span>
              </button>
            ))}
          </div>
          <ResetFiltersButton onClick={() => setFilters(emptyFilters)} disabled={isDefault} />
        </div>
      </section>

      <FormSuccess message={notice} />

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3 font-semibold">Tài khoản</th>
                <th className="px-3 py-3 font-semibold">Hồ sơ</th>
                <th className="px-3 py-3 font-semibold">Vai trò</th>
                <th className="px-3 py-3 font-semibold">Trạng thái</th>
                <th className="px-5 py-3 text-right font-semibold">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((a) => {
                const self = a.maTaiKhoan === currentAccountId;
                const locked = a.trangThai === "BI_KHOA";
                const profileHref =
                  a.maNhanVien != null ? `/employees/${a.maNhanVien}` : a.maNguoiDung != null ? `/customers/${a.maNguoiDung}` : null;
                return (
                  <tr key={a.maTaiKhoan} className="transition hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <p className="font-medium text-slate-900">
                        {a.tenDangNhap}
                        {self && <span className="ml-2 text-xs font-normal text-teal-700">(bạn)</span>}
                      </p>
                      <p className="text-xs text-slate-500">{a.email ?? "Chưa có email"}</p>
                    </td>
                    <td className="px-3 py-3">
                      {profileHref ? (
                        <Link href={profileHref} className="font-medium text-slate-800 hover:text-teal-700">
                          {a.hoTen}
                        </Link>
                      ) : (
                        <span className="text-slate-500">—</span>
                      )}
                      <p className="text-xs text-slate-500">
                        {a.maNhanVien != null ? `Nhân viên NV-${a.maNhanVien}` : `Khách hàng KH-${a.maNguoiDung}`}
                      </p>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${roleBadge(a.tenVaiTro)}`}
                      >
                        {roleLabel(a.tenVaiTro)}
                      </span>
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${ACCOUNT_STATUS[a.trangThai].className}`}
                      >
                        {ACCOUNT_STATUS[a.trangThai].label}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          className={iconButton}
                          disabled={self || a.maNguoiDung != null}
                          title={
                            self
                              ? ACCOUNT_MESSAGES.selfRole
                              : a.maNguoiDung != null
                                ? ACCOUNT_MESSAGES.customerRoleOnly
                                : "Đổi vai trò"
                          }
                          onClick={() => {
                            setNotice(null);
                            setRoleId("");
                            setRoleTarget(a);
                          }}
                        >
                          <Icon name="keyRound" className="size-4.5" />
                          <span className="sr-only">Đổi vai trò</span>
                        </button>
                        <button
                          type="button"
                          className={`${iconButton} ${locked ? "hover:bg-emerald-50 hover:text-emerald-700" : "hover:bg-rose-50 hover:text-rose-600"}`}
                          disabled={self}
                          title={self ? ACCOUNT_MESSAGES.selfStatus : locked ? "Mở khóa tài khoản" : "Khóa tài khoản"}
                          onClick={() => {
                            setNotice(null);
                            setStatusTarget(a);
                          }}
                        >
                          <Icon name={locked ? "checkCircle" : "lock"} className="size-4.5" />
                          <span className="sr-only">{locked ? "Mở khóa tài khoản" : "Khóa tài khoản"}</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {visible.length === 0 && (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Icon name="keyRound" className="size-6" />
            </div>
            <p className="mt-3 font-medium text-slate-900">Không tìm thấy tài khoản</p>
            <p className="mt-1 text-sm text-slate-500">Thử đổi từ khóa hoặc vai trò.</p>
          </div>
        )}
      </section>

      <ConfirmDialog
        open={statusTarget !== null}
        title={statusTarget?.trangThai === "BI_KHOA" ? "Mở khóa tài khoản?" : "Khóa tài khoản?"}
        confirmLabel={statusTarget?.trangThai === "BI_KHOA" ? "Mở khóa" : "Khóa tài khoản"}
        tone={statusTarget?.trangThai === "BI_KHOA" ? "primary" : "danger"}
        loading={busy}
        error={dialogError}
        onConfirm={confirmStatus}
        onClose={closeStatus}
      >
        {statusTarget?.trangThai === "BI_KHOA" ? (
          <p>
            <strong>{statusTarget.tenDangNhap}</strong> sẽ đăng nhập lại được bằng mật khẩu hiện tại.
          </p>
        ) : (
          <p>
            <strong>{statusTarget?.tenDangNhap}</strong> sẽ bị đăng xuất khỏi mọi thiết bị và không đăng nhập được cho đến
            khi được mở khóa.
          </p>
        )}
      </ConfirmDialog>

      <ConfirmDialog
        open={roleTarget !== null}
        title="Đổi vai trò tài khoản"
        confirmLabel="Đổi vai trò"
        tone="primary"
        loading={busy}
        error={dialogError}
        onConfirm={confirmRole}
        onClose={closeRole}
      >
        {roleTarget && (
          <div className="space-y-3">
            <p>
              <strong>{roleTarget.tenDangNhap}</strong> đang là {roleLabel(roleTarget.tenVaiTro)}. Sau khi đổi, người dùng
              phải đăng nhập lại.
            </p>
            <SelectField
              id="tk-vai-tro-moi"
              label="Vai trò mới"
              required
              placeholder="Chọn vai trò"
              options={roleOptions(roleTarget)}
              value={roleId}
              onChange={(e) => {
                setRoleId(e.target.value);
                setDialogError(null);
              }}
            />
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
