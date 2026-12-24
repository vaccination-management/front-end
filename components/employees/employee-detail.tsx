"use client";

import Link from "next/link";
import { useCallback, useState, type ReactNode } from "react";
import { AuthResult, primaryActionClass } from "@/components/auth/auth-result";
import { PageHeader, secondaryLinkClass } from "@/components/dashboard/page-header";
import { Icon, type IconName } from "@/components/icon";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ACCOUNT_STATUS, getInitials, ROLE_BADGE, ROLE_LABELS } from "@/lib/format";
import { deleteEmployeeAction } from "@/lib/api/staff-people-actions";
import type { NhanVienResponse } from "@/lib/types";

function Info({ icon, label, children }: { icon: IconName; label: string; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
        <Icon name={icon} className="size-4.5" />
      </div>
      <div className="min-w-0">
        <dt className="text-xs text-slate-500">{label}</dt>
        <dd className="mt-0.5 break-words text-sm font-medium text-slate-900">
          {children || <span className="font-normal text-slate-400">Chưa cập nhật</span>}
        </dd>
      </div>
    </div>
  );
}

const dangerButtonClass =
  "inline-flex h-10 items-center gap-2 rounded-lg border border-rose-200 bg-white px-4 text-sm font-medium text-rose-600 shadow-sm transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50";

export function EmployeeDetail({ employee, isSelf }: { employee: NhanVienResponse; isSelf: boolean }) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleted, setDeleted] = useState(false);
  const closeDialog = useCallback(() => setConfirming(false), []);

  async function confirmDelete() {
    setDeleting(true);
    setDeleteError(null);
    const result = await deleteEmployeeAction(employee);
    setDeleting(false);
    if (!result.ok) {
      setDeleteError(result.error.message);
      return;
    }
    setConfirming(false);
    setDeleted(true);
  }

  if (deleted) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <PageHeader title="Đã xóa nhân viên" backHref="/employees" backLabel="Quay lại danh sách nhân viên" />
        <Card title="Xóa nhân viên">
          <div className="p-6">
            <AuthResult
              icon="checkCircle"
              tone="success"
              title="Đã xóa nhân viên"
              actions={
                <Link href="/employees" className={primaryActionClass}>
                  Về danh sách nhân viên
                </Link>
              }
            >
              <p>
                <strong className="text-slate-900">{employee.hoTen}</strong> đã bị xóa cùng tài khoản đăng nhập và
                được đăng xuất khỏi mọi thiết bị. Dữ liệu tiêm chủng do nhân viên thực hiện vẫn được giữ nguyên.
              </p>
            </AuthResult>
          </div>
        </Card>
      </div>
    );
  }

  const role = employee.tenVaiTro;
  const status = employee.trangThai;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title={employee.hoTen}
        description={`Mã nhân viên NV-${employee.maNhanVien}`}
        backHref="/employees"
        backLabel="Quay lại danh sách nhân viên"
        actions={
          <>
            <Link href={`/employees/${employee.maNhanVien}/edit`} className={secondaryLinkClass}>
              <Icon name="pencil" className="size-4" />
              Sửa hồ sơ
            </Link>
            <button
              type="button"
              className={dangerButtonClass}
              disabled={isSelf}
              title={isSelf ? "Không thể xóa hồ sơ nhân viên của chính mình" : undefined}
              onClick={() => {
                setDeleteError(null);
                setConfirming(true);
              }}
            >
              <Icon name="trash" className="size-4" />
              Xóa nhân viên
            </button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Hồ sơ nhân viên" className="lg:col-span-2">
          <div className="flex items-center gap-4 border-b border-slate-100 px-5 py-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-teal-700 text-sm font-semibold text-white">
              {getInitials(employee.hoTen)}
            </span>
            <div className="min-w-0">
              <p className="font-semibold text-slate-900">{employee.hoTen}</p>
              {role && <p className="text-sm text-slate-500">{ROLE_LABELS[role]}</p>}
            </div>
          </div>
          <dl className="grid gap-5 p-5 sm:grid-cols-2">
            <Info icon="keyRound" label="CMND/CCCD">
              <span className="tabular-nums">{employee.cmnd}</span>
            </Info>
            <Info icon="mapPin" label="Nơi ở">
              {employee.diaChi}
            </Info>
            <div className="sm:col-span-2">
              <Info icon="stethoscope" label="Mô tả">
                {employee.moTa && <span className="whitespace-pre-line font-normal">{employee.moTa}</span>}
              </Info>
            </div>
          </dl>
        </Card>

        <Card title="Tài khoản đăng nhập">
          <dl className="space-y-4 p-5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Tên đăng nhập</dt>
              <dd className="font-medium text-slate-900">{employee.tenDangNhap ? `@${employee.tenDangNhap}` : "—"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Email</dt>
              <dd className="min-w-0 break-all text-right font-medium text-slate-900">{employee.email ?? "—"}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Vai trò</dt>
              <dd>
                {role ? (
                  <span
                    className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${ROLE_BADGE[role]}`}
                  >
                    {ROLE_LABELS[role]}
                  </span>
                ) : (
                  "—"
                )}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-slate-500">Trạng thái</dt>
              <dd>
                {status ? (
                  <span
                    className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${ACCOUNT_STATUS[status].className}`}
                  >
                    {ACCOUNT_STATUS[status].label}
                  </span>
                ) : (
                  "—"
                )}
              </dd>
            </div>
            <p className="border-t border-slate-100 pt-3 text-xs text-slate-500">
              Đổi vai trò hoặc khóa tài khoản tại mục Tài khoản &amp; phân quyền.
            </p>
          </dl>
        </Card>
      </div>

      <ConfirmDialog
        open={confirming}
        title="Xóa nhân viên?"
        confirmLabel="Xóa nhân viên"
        loading={deleting}
        error={deleteError}
        onConfirm={confirmDelete}
        onClose={closeDialog}
      >
        <p>
          Hồ sơ và tài khoản <strong>@{employee.tenDangNhap}</strong> của <strong>{employee.hoTen}</strong> sẽ bị xóa,
          nhân viên bị đăng xuất khỏi mọi thiết bị. Lịch sử tiêm chủng, phiếu kho do nhân viên thực hiện vẫn được giữ.
        </p>
      </ConfirmDialog>
    </div>
  );
}
