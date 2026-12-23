"use client";

import { useState, type ReactNode, type SubmitEvent } from "react";
import { Icon, type IconName } from "@/components/icon";
import { Card } from "@/components/ui/card";
import {
  compactFieldClass,
  FieldRow,
  FormAlert,
  FormSuccess,
  RadioGroupField,
  secondaryButtonClass,
  SubmitButton,
  TextField,
} from "@/components/ui/form-field";
import { ACCOUNT_STATUS, formatDate, GENDER_LABELS, getInitials, ROLE_LABELS } from "@/lib/format";
import { updateMyProfileAction } from "@/lib/api/customer-actions";
import type { GioiTinh, NguoiDungRequest, TaiKhoanChiTietResponse } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { useTodayIso } from "@/lib/use-today";
import { fieldRules, LIMITS, type Schema } from "@/lib/validation";

interface ProfileFormValues {
  hoTen: string;
  ngaySinh: string;
  gioiTinh: GioiTinh | "";
  soDienThoai: string;
  diaChi: string;
  nguoiGiamHo: string;
}

const schema: Schema<ProfileFormValues> = {
  hoTen: fieldRules.fullName(),
  ngaySinh: fieldRules.birthDate(),
  soDienThoai: fieldRules.phone(),
  diaChi: fieldRules.address(),
  nguoiGiamHo: fieldRules.guardian(),
};

const genderOptions: { value: GioiTinh; label: string }[] = (Object.keys(GENDER_LABELS) as GioiTinh[]).map(
  (value) => ({ value, label: GENDER_LABELS[value] }),
);

function toFormValues(account: TaiKhoanChiTietResponse): ProfileFormValues {
  return {
    hoTen: account.hoTen ?? "",
    ngaySinh: account.ngaySinh ?? "",
    gioiTinh: account.gioiTinh ?? "",
    soDienThoai: account.soDienThoai ?? "",
    diaChi: account.diaChi ?? "",
    nguoiGiamHo: account.nguoiGiamHo ?? "",
  };
}

function toRequest(values: ProfileFormValues): NguoiDungRequest {
  const blankToNull = (value: string) => (value.trim() ? value.trim() : null);
  return {
    hoTen: values.hoTen.trim(),
    ngaySinh: blankToNull(values.ngaySinh),
    gioiTinh: values.gioiTinh || null,
    diaChi: blankToNull(values.diaChi),
    soDienThoai: blankToNull(values.soDienThoai),
    nguoiGiamHo: blankToNull(values.nguoiGiamHo),
  };
}

function InfoRow({ icon, label, value }: { icon: IconName; label: string; value: ReactNode }) {
  return (
    <div className="flex gap-3 py-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-slate-500">
        <Icon name={icon} className="size-4.5" />
      </div>
      <div className="min-w-0">
        <dt className="text-xs text-slate-500">{label}</dt>
        <dd className="mt-0.5 break-words text-sm font-medium text-slate-900">
          {value || <span className="font-normal text-slate-400">Chưa cập nhật</span>}
        </dd>
      </div>
    </div>
  );
}

function ProfileSummary({ account }: { account: TaiKhoanChiTietResponse }) {
  const status = ACCOUNT_STATUS[account.trangThai];
  const code = account.maNhanVien ? `NV-${account.maNhanVien}` : account.maNguoiDung ? `KH-${account.maNguoiDung}` : null;
  return (
    <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="bg-medical-pattern h-24" aria-hidden="true">
        <div className="bg-cross-grid h-full" />
      </div>
      <div className="flex flex-col gap-4 px-5 pb-5 sm:flex-row sm:items-end">
        <div className="-mt-10 flex size-20 shrink-0 items-center justify-center rounded-2xl bg-teal-700 text-2xl font-bold text-white ring-4 ring-white">
          {getInitials(account.hoTen, account.tenDangNhap)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-xl font-bold text-slate-900">{account.hoTen ?? account.tenDangNhap}</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Icon name="user" className="size-4" />@{account.tenDangNhap}
            </span>
            {code && <span className="tabular-nums">Mã: {code}</span>}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-800 ring-1 ring-inset ring-teal-600/20">
            {ROLE_LABELS[account.tenVaiTro]}
          </span>
          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${status.className}`}>
            {status.label}
          </span>
        </div>
      </div>
    </section>
  );
}

interface ProfileOverviewProps {
  account: TaiKhoanChiTietResponse;
  editable: boolean;
}

export function ProfileOverview({ account: initialAccount, editable }: ProfileOverviewProps) {
  const [account, setAccount] = useState(initialAccount);
  const [editing, setEditing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const form = useForm<ProfileFormValues>({ initialValues: toFormValues(initialAccount), schema, idPrefix: "ho-so-" });
  const { values, errors, setField } = form;
  const isStaff = account.maNhanVien != null;
  const yesterday = useTodayIso(-1);

  function startEditing() {
    form.setValues(toFormValues(account));
    form.setErrors({});
    form.setFormError(null);
    setSuccessMessage(null);
    setEditing(true);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;
    setSubmitting(true);
    const result = await updateMyProfileAction(toRequest(values));
    setSubmitting(false);
    if (!result.ok) {
      const serverErrors = result.error.errors;
      if (serverErrors && Object.keys(serverErrors).length > 0) {
        form.setErrors(serverErrors as Partial<Record<keyof ProfileFormValues, string>>);
      } else if (result.error.status === 409 && result.error.message.includes("Số điện thoại")) {
        form.setFieldError("soDienThoai", result.error.message);
      } else {
        form.setFormError(result.error.message);
      }
      return;
    }
    const { hoTen, ngaySinh, gioiTinh, diaChi, soDienThoai, nguoiGiamHo } = result.data;
    setAccount((prev) => ({ ...prev, hoTen, ngaySinh, gioiTinh, diaChi, soDienThoai, nguoiGiamHo }));
    setEditing(false);
    setSuccessMessage("Cập nhật hồ sơ thành công.");
  }

  return (
    <div className="space-y-6">
      <ProfileSummary account={account} />

      <Card
        title="Thông tin cá nhân"
        description={
          editable
            ? "Thông tin dùng cho hồ sơ tiêm chủng và liên hệ nhắc lịch."
            : "Thông tin nhân viên do quản trị viên quản lý."
        }
        headerExtra={
          editable &&
          (editing ? (
            <button
              type="button"
              onClick={() => setEditing(false)}
              disabled={submitting}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-60"
            >
              <Icon name="chevronRight" className="size-4 rotate-180" />
              Quay lại
            </button>
          ) : (
            <button
              type="button"
              onClick={startEditing}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold text-teal-700 transition hover:bg-teal-50"
            >
              <Icon name="pencil" className="size-4" />
              Chỉnh sửa
            </button>
          ))
        }
      >
        {!editing ? (
          <div className="px-5 pb-2 pt-3">
            <FormSuccess message={successMessage} />
            <dl className="grid divide-slate-100 sm:grid-cols-2 sm:gap-x-6">
              <InfoRow icon="user" label="Họ và tên" value={account.hoTen} />
              {isStaff ? (
                <InfoRow icon="keyRound" label="CMND/CCCD" value={account.cmnd} />
              ) : (
                <InfoRow icon="calendar" label="Ngày sinh" value={account.ngaySinh ? formatDate(account.ngaySinh) : null} />
              )}
              {!isStaff && (
                <InfoRow icon="users" label="Giới tính" value={account.gioiTinh ? GENDER_LABELS[account.gioiTinh] : null} />
              )}
              {!isStaff && <InfoRow icon="phone" label="Số điện thoại" value={account.soDienThoai} />}
              <InfoRow icon="mail" label="Email" value={account.email} />
              <InfoRow icon="mapPin" label="Địa chỉ" value={account.diaChi} />
              {!isStaff && <InfoRow icon="shieldPlus" label="Người giám hộ" value={account.nguoiGiamHo} />}
              {isStaff && <InfoRow icon="stethoscope" label="Vai trò" value={ROLE_LABELS[account.tenVaiTro]} />}
            </dl>
            {!editable && (
              <p className="mb-3 mt-2 flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2.5 text-xs text-slate-600">
                <Icon name="alertCircle" className="mt-0.5 size-4 shrink-0 text-slate-400" />
                Cần thay đổi thông tin? Vui lòng liên hệ quản trị viên hệ thống.
              </p>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-5 p-5">
            <FormAlert message={form.formError} />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <TextField
                  id={form.fieldId("hoTen")}
                  label="Họ và tên"
                  required
                  icon="user"
                  autoComplete="name"
                  maxLength={LIMITS.fullName}
                  value={values.hoTen}
                  onChange={(e) => setField("hoTen", e.target.value)}
                  error={errors.hoTen}
                />
              </div>
              <FieldRow className="sm:col-span-2">
                <div className={compactFieldClass}>
                  <TextField
                    id={form.fieldId("ngaySinh")}
                    label="Ngày sinh"
                    type="date"
                    icon="calendar"
                    autoComplete="bday"
                    max={yesterday}
                    value={values.ngaySinh}
                    onChange={(e) => setField("ngaySinh", e.target.value)}
                    error={errors.ngaySinh}
                  />
                </div>
                <div className={compactFieldClass}>
                  <TextField
                    id={form.fieldId("soDienThoai")}
                    label="Số điện thoại"
                    type="tel"
                    digitsOnly
                    icon="phone"
                    autoComplete="tel"
                    placeholder="0901234567"
                    maxLength={10}
                    value={values.soDienThoai}
                    onChange={(e) => setField("soDienThoai", e.target.value)}
                    error={errors.soDienThoai}
                  />
                </div>
                <RadioGroupField
                  id={form.fieldId("gioiTinh")}
                  label="Giới tính"
                  options={genderOptions}
                  value={values.gioiTinh}
                  onChange={(value) => setField("gioiTinh", value)}
                  error={errors.gioiTinh}
                />
              </FieldRow>
              <TextField
                id={form.fieldId("nguoiGiamHo")}
                label="Người giám hộ"
                icon="shieldPlus"
                placeholder="Dành cho trẻ em hoặc người cần giám hộ"
                maxLength={LIMITS.guardian}
                value={values.nguoiGiamHo}
                onChange={(e) => setField("nguoiGiamHo", e.target.value)}
                error={errors.nguoiGiamHo}
              />
              <TextField
                id={form.fieldId("diaChi")}
                label="Địa chỉ"
                icon="mapPin"
                autoComplete="street-address"
                placeholder="Số nhà, đường, phường/xã, tỉnh/thành"
                maxLength={LIMITS.address}
                value={values.diaChi}
                onChange={(e) => setField("diaChi", e.target.value)}
                error={errors.diaChi}
              />
            </div>
            <p className="text-xs text-slate-500">
              Tên đăng nhập và email không thể tự thay đổi. Liên hệ trung tâm nếu cần hỗ trợ.
            </p>
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setEditing(false)}
                disabled={submitting}
                className={secondaryButtonClass}
              >
                Hủy
              </button>
              <SubmitButton loading={submitting} loadingText="Đang lưu..." fullWidth={false}>
                Lưu thay đổi
              </SubmitButton>
            </div>
          </form>
        )}
      </Card>
    </div>
  );
}
