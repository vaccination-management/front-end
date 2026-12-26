"use client";

import Link from "next/link";
import { useState, type SubmitEvent } from "react";
import { AuthResult, primaryActionClass } from "@/components/auth/auth-result";
import { Icon } from "@/components/icon";
import { Card } from "@/components/ui/card";
import {
  compactFieldClass,
  FieldRow,
  FormAlert,
  RadioGroupField,
  secondaryButtonClass,
  SubmitButton,
  TextField,
} from "@/components/ui/form-field";
import { saveCustomerAction } from "@/lib/api/staff-people-actions";
import { CUSTOMER_MESSAGES } from "@/lib/customers";
import { GENDER_LABELS } from "@/lib/format";
import type { GioiTinh, NguoiDungResponse } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { useTodayIso } from "@/lib/use-today";
import { fieldRules, LIMITS, type Schema } from "@/lib/validation";
import { useMarkSaved, withFreshAfterSave } from "@/components/ui/fresh-after-save";

interface CustomerValues {
  hoTen: string;
  ngaySinh: string;
  gioiTinh: GioiTinh | "";
  soDienThoai: string;
  nguoiGiamHo: string;
  diaChi: string;
}

const schema: Schema<CustomerValues> = {
  hoTen: fieldRules.fullName(),
  ngaySinh: fieldRules.birthDate(),
  soDienThoai: fieldRules.phone(),
  nguoiGiamHo: fieldRules.guardian(),
  diaChi: fieldRules.address(),
};

const genderOptions = (Object.keys(GENDER_LABELS) as GioiTinh[]).map((value) => ({
  value,
  label: GENDER_LABELS[value],
}));

const blankToNull = (value: string) => (value.trim() ? value.trim() : null);

function CustomerFormBody({ customer }: { customer: NguoiDungResponse | null }) {
  const isEdit = customer !== null;
  const backHref = customer ? `/customers/${customer.maNguoiDung}` : "/customers";
  const form = useForm<CustomerValues>({
    initialValues: {
      hoTen: customer?.hoTen ?? "",
      ngaySinh: customer?.ngaySinh ?? "",
      gioiTinh: customer?.gioiTinh ?? "",
      soDienThoai: customer?.soDienThoai ?? "",
      nguoiGiamHo: customer?.nguoiGiamHo ?? "",
      diaChi: customer?.diaChi ?? "",
    },
    schema,
  });
  const { values, errors, setField } = form;
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState<NguoiDungResponse | null>(null);
  const markSaved = useMarkSaved();
  const yesterday = useTodayIso(-1);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;
    setSubmitting(true);
    const result = await saveCustomerAction(
      {
        hoTen: values.hoTen.trim(),
        ngaySinh: values.ngaySinh || null,
        gioiTinh: values.gioiTinh || null,
        soDienThoai: blankToNull(values.soDienThoai),
        nguoiGiamHo: blankToNull(values.nguoiGiamHo),
        diaChi: blankToNull(values.diaChi),
      },
      customer,
    );
    setSubmitting(false);
    if (result.ok) {
      setSaved(result.data);
      markSaved();
      return;
    }
    if (result.error.message === CUSTOMER_MESSAGES.duplicatePhone) form.setFieldError("soDienThoai", result.error.message);
    else form.setFormError(result.error.message);
  }

  function resetForm() {
    form.setValues({ hoTen: "", ngaySinh: "", gioiTinh: "", soDienThoai: "", nguoiGiamHo: "", diaChi: "" });
    form.setErrors({});
    setSaved(null);
  }

  if (saved) {
    return (
      <Card title={isEdit ? "Đã cập nhật khách hàng" : "Đã thêm khách hàng"}>
        <div className="p-6">
          <AuthResult
            icon="checkCircle"
            tone="success"
            title={isEdit ? "Cập nhật thành công" : "Thêm khách hàng thành công"}
            actions={
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link href={isEdit ? backHref : "/customers"} className={primaryActionClass}>
                  {isEdit ? "Về chi tiết khách hàng" : "Về danh sách khách hàng"}
                </Link>
                {!isEdit && (
                  <button type="button" onClick={resetForm} className={secondaryButtonClass}>
                    Thêm khách hàng khác
                  </button>
                )}
              </div>
            }
          >
            <p>
              <strong className="text-slate-900">{saved.hoTen}</strong> · KH-{saved.maNguoiDung}
              {saved.soDienThoai && ` · ${saved.soDienThoai}`}
            </p>
            {!isEdit && (
              <p className="mt-1">
                Khách được tạo tại quầy, chưa có tài khoản đăng nhập. Có thể tạo tài khoản từ trang chi tiết khách hàng.
              </p>
            )}
          </AuthResult>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <FormAlert message={form.formError} />

      <Card title="Thông tin khách hàng" description="Theo giấy tờ tùy thân hoặc khai báo của người giám hộ.">
        <div className="space-y-4 p-5">
          <TextField
            id={form.fieldId("hoTen")}
            label="Họ và tên"
            required
            icon="user"
            maxLength={LIMITS.fullName}
            placeholder="vd: Nguyễn Văn An"
            value={values.hoTen}
            onChange={(e) => setField("hoTen", e.target.value)}
            error={errors.hoTen}
          />
          <FieldRow>
            <div className={compactFieldClass}>
              <TextField
                id={form.fieldId("ngaySinh")}
                label="Ngày sinh"
                type="date"
                icon="calendar"
                max={yesterday}
                value={values.ngaySinh}
                onChange={(e) => setField("ngaySinh", e.target.value)}
                error={errors.ngaySinh}
              />
            </div>
            <div className={compactFieldClass}>
              <TextField
                id={form.fieldId("soDienThoai")}
                label="Điện thoại"
                type="tel"
                digitsOnly
                icon="phone"
                maxLength={10}
                placeholder="0901234567"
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
            />
          </FieldRow>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id={form.fieldId("nguoiGiamHo")}
              label="Người giám hộ"
              icon="shieldPlus"
              maxLength={LIMITS.guardian}
              placeholder="vd: Nguyễn Văn B (cha)"
              value={values.nguoiGiamHo}
              onChange={(e) => setField("nguoiGiamHo", e.target.value)}
              error={errors.nguoiGiamHo}
              hint="Dành cho trẻ em hoặc người cần giám hộ"
            />
            <TextField
              id={form.fieldId("diaChi")}
              label="Địa chỉ"
              icon="mapPin"
              maxLength={LIMITS.address}
              placeholder="Số nhà, đường, phường/xã, tỉnh/thành"
              value={values.diaChi}
              onChange={(e) => setField("diaChi", e.target.value)}
              error={errors.diaChi}
            />
          </div>
        </div>
      </Card>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href={backHref} className={secondaryButtonClass}>
          <Icon name="chevronRight" className="size-4 rotate-180" />
          Quay lại
        </Link>
        <SubmitButton loading={submitting} loadingText="Đang lưu..." fullWidth={false}>
          {isEdit ? "Lưu thay đổi" : "Thêm khách hàng"}
        </SubmitButton>
      </div>
    </form>
  );
}

export const CustomerForm = withFreshAfterSave(CustomerFormBody);
