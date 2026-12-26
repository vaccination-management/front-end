"use client";

import Link from "next/link";
import { useState, type SubmitEvent } from "react";
import { AuthResult, primaryActionClass } from "@/components/auth/auth-result";
import { Icon } from "@/components/icon";
import { Card } from "@/components/ui/card";
import {
  FieldRow,
  FormAlert,
  secondaryButtonClass,
  SubmitButton,
  TextField,
} from "@/components/ui/form-field";
import { saveSupplierAction } from "@/lib/api/staff-inventory-actions";
import { SUPPLIER_LIMITS, supplierRules, type NhaCungCapResponse } from "@/lib/suppliers";
import { useForm } from "@/lib/use-form";
import { fieldRules, LIMITS, type Schema } from "@/lib/validation";
import { useMarkSaved, withFreshAfterSave } from "@/components/ui/fresh-after-save";

interface SupplierValues {
  tenNhaCungCap: string;
  soDienThoai: string;
  email: string;
  diaChi: string;
}

const schema: Schema<SupplierValues> = {
  tenNhaCungCap: supplierRules.name(),
  soDienThoai: supplierRules.phone(),
  email: fieldRules.optionalEmail(),
  diaChi: supplierRules.address(),
};

const blankToNull = (value: string) => (value.trim() ? value.trim() : null);

function SupplierFormBody({ supplier }: { supplier: NhaCungCapResponse | null }) {
  const isEdit = supplier !== null;
  const backHref = supplier ? `/suppliers/${supplier.maNhaCungCap}` : "/suppliers";
  const form = useForm<SupplierValues>({
    initialValues: {
      tenNhaCungCap: supplier?.tenNhaCungCap ?? "",
      soDienThoai: supplier?.soDienThoai ?? "",
      email: supplier?.email ?? "",
      diaChi: supplier?.diaChi ?? "",
    },
    schema,
  });
  const { values, errors, setField } = form;
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState<NhaCungCapResponse | null>(null);
  const markSaved = useMarkSaved();

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;
    setSubmitting(true);
    const result = await saveSupplierAction(
      {
        tenNhaCungCap: values.tenNhaCungCap.trim(),
        soDienThoai: blankToNull(values.soDienThoai),
        email: blankToNull(values.email),
        diaChi: blankToNull(values.diaChi),
      },
      supplier,
    );
    setSubmitting(false);
    if (!result.ok) {
      form.setFormError(result.error.message);
      return;
    }
    setSaved(result.data);
    markSaved();
  }

  if (saved) {
    return (
      <Card title={isEdit ? "Đã cập nhật nhà cung cấp" : "Đã thêm nhà cung cấp"}>
        <div className="p-6">
          <AuthResult
            icon="checkCircle"
            tone="success"
            title={isEdit ? "Cập nhật thành công" : "Thêm nhà cung cấp thành công"}
            actions={
              <Link href={isEdit ? backHref : "/suppliers"} className={primaryActionClass}>
                {isEdit ? "Về chi tiết nhà cung cấp" : "Về danh sách nhà cung cấp"}
              </Link>
            }
          >
            <p>
              <strong className="text-slate-900">{saved.tenNhaCungCap}</strong>
              {saved.soDienThoai && ` · ${saved.soDienThoai}`}
            </p>
          </AuthResult>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <FormAlert message={form.formError} />
      <Card title="Thông tin nhà cung cấp" description="Đơn vị cung cấp vắc xin cho trung tâm.">
        <div className="space-y-4 p-5">
          <TextField
            id={form.fieldId("tenNhaCungCap")}
            label="Tên nhà cung cấp"
            required
            icon="truck"
            maxLength={SUPPLIER_LIMITS.name}
            placeholder="vd: Công ty CP Dược phẩm Minh An"
            value={values.tenNhaCungCap}
            onChange={(e) => setField("tenNhaCungCap", e.target.value)}
            error={errors.tenNhaCungCap}
          />
          <FieldRow>
            <div className="w-full sm:w-56">
              <TextField
                id={form.fieldId("soDienThoai")}
                label="Số điện thoại"
                type="tel"
                digitsOnly
                fieldWidth="full"
                icon="phone"
                maxLength={11}
                placeholder="02838123456"
                value={values.soDienThoai}
                onChange={(e) => setField("soDienThoai", e.target.value)}
                error={errors.soDienThoai}
                hint="10–11 chữ số, bắt đầu bằng 0"
              />
            </div>
            <div className="w-full sm:min-w-72 sm:flex-1">
              <TextField
                id={form.fieldId("email")}
                label="Email"
                type="email"
                icon="mail"
                placeholder="kinhdoanh@congty.vn"
                value={values.email}
                onChange={(e) => setField("email", e.target.value)}
                error={errors.email}
              />
            </div>
          </FieldRow>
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
      </Card>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href={backHref} className={secondaryButtonClass}>
          <Icon name="chevronRight" className="size-4 rotate-180" />
          Quay lại
        </Link>
        <SubmitButton loading={submitting} loadingText="Đang lưu..." fullWidth={false}>
          {isEdit ? "Lưu thay đổi" : "Thêm nhà cung cấp"}
        </SubmitButton>
      </div>
    </form>
  );
}

export const SupplierForm = withFreshAfterSave(SupplierFormBody);
