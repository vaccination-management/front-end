"use client";

import Link from "next/link";
import { useCallback, useState, type ReactNode } from "react";
import { AuthResult, primaryActionClass } from "@/components/auth/auth-result";
import { PageHeader, secondaryLinkClass } from "@/components/dashboard/page-header";
import { Icon, type IconName } from "@/components/icon";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormSuccess, TextField } from "@/components/ui/form-field";
import { createCustomerAccountAction, deleteCustomerAction } from "@/lib/api/staff-people-actions";
import { CUSTOMER_MESSAGES } from "@/lib/customers";
import { formatAge, formatDate, GENDER_LABELS, getInitials } from "@/lib/format";
import type { HoSoBenhAnResponse, NguoiDungResponse } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { useTodayIso } from "@/lib/use-today";
import { fieldRules, type Schema } from "@/lib/validation";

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

interface AccountValues {
  tenDangNhap: string;
  email: string;
}

const accountSchema: Schema<AccountValues> = {
  tenDangNhap: fieldRules.username(),
  email: fieldRules.email(),
};

const accountFields: Record<string, keyof AccountValues> = {
  [CUSTOMER_MESSAGES.duplicateUsername]: "tenDangNhap",
  [CUSTOMER_MESSAGES.duplicateEmail]: "email",
};

const dangerButtonClass =
  "inline-flex h-10 items-center gap-2 rounded-lg border border-rose-200 bg-white px-4 text-sm font-medium text-rose-600 shadow-sm transition hover:bg-rose-50";

interface CustomerDetailProps {
  customer: NguoiDungResponse;
  record: HoSoBenhAnResponse | null;
  shotCount: number;
  canCreateAccount: boolean;
  canDelete: boolean;
}

export function CustomerDetail({ customer: initial, record, shotCount, canCreateAccount, canDelete }: CustomerDetailProps) {
  const [customer, setCustomer] = useState(initial);
  const [dialog, setDialog] = useState<"account" | "delete" | null>(null);
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [deleted, setDeleted] = useState(false);
  const today = useTodayIso();
  const accountForm = useForm<AccountValues>({
    initialValues: { tenDangNhap: "", email: "" },
    schema: accountSchema,
    idPrefix: "tk-kh-",
  });

  const closeDialog = useCallback(() => {
    setDialog(null);
    setDialogError(null);
  }, []);

  function openAccountDialog() {
    accountForm.setValues({ tenDangNhap: "", email: "" });
    accountForm.setErrors({});
    setNotice(null);
    setDialogError(null);
    setDialog("account");
  }

  async function createAccount() {
    if (!accountForm.validate()) return;
    setBusy(true);
    const result = await createCustomerAccountAction(customer, {
      tenDangNhap: accountForm.values.tenDangNhap.trim(),
      email: accountForm.values.email.trim(),
    });
    setBusy(false);
    if (!result.ok) {
      const field = accountFields[result.error.message];
      if (field) accountForm.setFieldError(field, result.error.message);
      else setDialogError(result.error.message);
      return;
    }
    setCustomer(result.data);
    setNotice(
      `Đã tạo tài khoản @${result.data.tenDangNhap}. Email hướng dẫn đặt mật khẩu đã được gửi tới ${result.data.email}.`,
    );
    closeDialog();
  }

  async function deleteCustomer() {
    setBusy(true);
    const result = await deleteCustomerAction(customer);
    setBusy(false);
    if (!result.ok) {
      setDialogError(result.error.message);
      return;
    }
    closeDialog();
    setDeleted(true);
  }

  if (deleted) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <PageHeader title="Đã xóa khách hàng" backHref="/customers" backLabel="Quay lại danh sách khách hàng" />
        <Card title="Xóa khách hàng">
          <div className="p-6">
            <AuthResult
              icon="checkCircle"
              tone="success"
              title="Đã xóa khách hàng"
              actions={
                <Link href="/customers" className={primaryActionClass}>
                  Về danh sách khách hàng
                </Link>
              }
            >
              <p>
                <strong className="text-slate-900">{customer.hoTen}</strong> (KH-{customer.maNguoiDung}) đã bị xóa
                {customer.maTaiKhoan != null && " cùng tài khoản đăng nhập"}.
              </p>
            </AuthResult>
          </div>
        </Card>
      </div>
    );
  }

  const hasAccount = customer.maTaiKhoan != null;

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title={customer.hoTen}
        description={`Mã khách hàng KH-${customer.maNguoiDung}`}
        backHref="/customers"
        backLabel="Quay lại danh sách khách hàng"
        actions={
          <>
            <Link href={`/customers/${customer.maNguoiDung}/edit`} className={secondaryLinkClass}>
              <Icon name="pencil" className="size-4" />
              Sửa thông tin
            </Link>
            {canDelete && (
              <button
                type="button"
                className={dangerButtonClass}
                onClick={() => {
                  setNotice(null);
                  setDialogError(null);
                  setDialog("delete");
                }}
              >
                <Icon name="trash" className="size-4" />
                Xóa khách hàng
              </button>
            )}
          </>
        }
      />

      <FormSuccess message={notice} />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Thông tin cá nhân" className="lg:col-span-2">
          <div className="flex items-center gap-4 border-b border-slate-100 px-5 py-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-teal-700 text-sm font-semibold text-white">
              {getInitials(customer.hoTen)}
            </span>
            <div className="min-w-0">
              <p className="font-semibold text-slate-900">{customer.hoTen}</p>
              <p className="text-sm text-slate-500">
                {customer.gioiTinh ? GENDER_LABELS[customer.gioiTinh] : "Chưa rõ giới tính"}
                {customer.ngaySinh && ` · ${formatAge(customer.ngaySinh, today)}`}
              </p>
            </div>
          </div>
          <dl className="grid gap-5 p-5 sm:grid-cols-2">
            <Info icon="calendar" label="Ngày sinh">
              {customer.ngaySinh && <span className="tabular-nums">{formatDate(customer.ngaySinh)}</span>}
            </Info>
            <Info icon="phone" label="Điện thoại">
              {customer.soDienThoai && <span className="tabular-nums">{customer.soDienThoai}</span>}
            </Info>
            <Info icon="shieldPlus" label="Người giám hộ">
              {customer.nguoiGiamHo}
            </Info>
            <Info icon="mapPin" label="Địa chỉ">
              {customer.diaChi}
            </Info>
          </dl>
        </Card>

        <div className="space-y-6">
          <Card title="Tài khoản đăng nhập">
            {hasAccount ? (
              <dl className="space-y-3 p-5 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Tên đăng nhập</dt>
                  <dd className="font-medium text-slate-900">@{customer.tenDangNhap}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Email</dt>
                  <dd className="min-w-0 break-all text-right font-medium text-slate-900">{customer.email ?? "—"}</dd>
                </div>
              </dl>
            ) : (
              <div className="space-y-3 p-5 text-sm">
                <p className="text-slate-600">
                  Khách được tạo tại quầy, chưa có tài khoản để tự đăng ký tiêm và xem lịch sử tiêm.
                </p>
                {canCreateAccount && (
                  <button
                    type="button"
                    onClick={openAccountDialog}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800"
                  >
                    <Icon name="keyRound" className="size-4" />
                    Tạo tài khoản
                  </button>
                )}
              </div>
            )}
          </Card>

          <Card title="Hồ sơ bệnh án">
            {record ? (
              <div className="space-y-3 p-5 text-sm">
                <dl className="space-y-3">
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Mã hồ sơ</dt>
                    <dd className="font-medium tabular-nums text-slate-900">HS-{record.maHoSo}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Ngày lập</dt>
                    <dd className="font-medium tabular-nums text-slate-900">{formatDate(record.ngayLap)}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-slate-500">Số mũi đã tiêm</dt>
                    <dd className="font-medium tabular-nums text-slate-900">{shotCount}</dd>
                  </div>
                </dl>
                <Link
                  href={`/medical-records/${record.maHoSo}`}
                  className="inline-flex items-center gap-1 font-medium text-teal-700 hover:text-teal-800"
                >
                  Xem hồ sơ bệnh án
                  <Icon name="chevronRight" className="size-4" />
                </Link>
              </div>
            ) : (
              <p className="p-5 text-sm text-slate-500">Khách hàng chưa có hồ sơ bệnh án.</p>
            )}
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={dialog === "account"}
        title="Tạo tài khoản cho khách hàng"
        confirmLabel="Tạo tài khoản"
        tone="primary"
        loading={busy}
        error={dialogError}
        onConfirm={createAccount}
        onClose={closeDialog}
      >
        <p className="mb-4">
          Hệ thống gửi email để <strong>{customer.hoTen}</strong> tự đặt mật khẩu. Nhân viên không biết mật khẩu của
          khách.
        </p>
        <div className="space-y-4">
          <TextField
            id={accountForm.fieldId("tenDangNhap")}
            label="Tên đăng nhập"
            required
            icon="user"
            autoComplete="off"
            placeholder="vd: an.nguyen"
            value={accountForm.values.tenDangNhap}
            onChange={(e) => accountForm.setField("tenDangNhap", e.target.value)}
            error={accountForm.errors.tenDangNhap}
            hint="4 – 50 ký tự: chữ không dấu, số, dấu chấm hoặc gạch dưới"
          />
          <TextField
            id={accountForm.fieldId("email")}
            label="Email"
            required
            type="email"
            icon="mail"
            autoComplete="off"
            placeholder="khachhang@email.com"
            value={accountForm.values.email}
            onChange={(e) => accountForm.setField("email", e.target.value)}
            error={accountForm.errors.email}
          />
        </div>
      </ConfirmDialog>

      <ConfirmDialog
        open={dialog === "delete"}
        title="Xóa khách hàng?"
        confirmLabel="Xóa khách hàng"
        loading={busy}
        error={dialogError}
        onConfirm={deleteCustomer}
        onClose={closeDialog}
      >
        <p>
          <strong>{customer.hoTen}</strong> (KH-{customer.maNguoiDung}) sẽ bị xóa
          {hasAccount && <> cùng tài khoản đăng nhập @{customer.tenDangNhap}</>}. Chỉ nên xóa khách hàng tạo nhầm, chưa
          có dữ liệu tiêm chủng.
        </p>
      </ConfirmDialog>
    </div>
  );
}
