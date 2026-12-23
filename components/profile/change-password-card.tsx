"use client";

import { useState, type SubmitEvent } from "react";
import { Card } from "@/components/ui/card";
import { FormAlert, FormSuccess, SubmitButton } from "@/components/ui/form-field";
import { PasswordField } from "@/components/ui/password-field";
import { PasswordStrength } from "@/components/ui/password-strength";
import { changePasswordAction } from "@/lib/api/customer-actions";
import type { ChangePasswordRequest } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { fieldRules, LIMITS, type Schema } from "@/lib/validation";

const initialValues: ChangePasswordRequest = { matKhauHienTai: "", matKhauMoi: "", xacNhanMatKhauMoi: "" };

const schema: Schema<ChangePasswordRequest> = {
  matKhauHienTai: fieldRules.currentPassword(),
  matKhauMoi: fieldRules.newPassword<ChangePasswordRequest>("matKhauHienTai"),
  xacNhanMatKhauMoi: fieldRules.confirmPassword<ChangePasswordRequest>("matKhauMoi", "mật khẩu mới"),
};

const serverErrorFields: Record<string, keyof ChangePasswordRequest> = {
  "Mật khẩu hiện tại không đúng": "matKhauHienTai",
  "Mật khẩu mới phải khác mật khẩu hiện tại": "matKhauMoi",
  "Mật khẩu xác nhận không khớp": "xacNhanMatKhauMoi",
};

export function ChangePasswordCard() {
  const form = useForm<ChangePasswordRequest>({ initialValues, schema, idPrefix: "doi-mk-" });
  const { values, errors, setField } = form;
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  function updateField(field: keyof ChangePasswordRequest, value: string) {
    setSuccessMessage(null);
    setField(field, value);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setSuccessMessage(null);
    if (!form.validate()) return;
    setSubmitting(true);
    const result = await changePasswordAction(values);
    setSubmitting(false);
    if (result.ok) {
      form.setValues(initialValues);
      setSuccessMessage(result.data.message);
      return;
    }
    const fieldErrors = Object.entries(result.error.errors ?? {}) as [keyof ChangePasswordRequest, string][];
    if (fieldErrors.length > 0) {
      for (const [name, message] of fieldErrors) form.setFieldError(name, message);
      return;
    }
    const field = serverErrorFields[result.error.message];
    if (field) form.setFieldError(field, result.error.message);
    else form.setFormError(result.error.message);
  }

  return (
    <Card title="Đổi mật khẩu" description="Sau khi đổi, các thiết bị khác sẽ phải đăng nhập lại.">
      <form onSubmit={handleSubmit} noValidate className="space-y-5 p-5">
        <FormAlert message={form.formError} />
        <FormSuccess message={successMessage} />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2 sm:max-w-[calc(50%-0.5rem)]">
            <PasswordField
              id={form.fieldId("matKhauHienTai")}
              label="Mật khẩu hiện tại"
              required
              autoComplete="current-password"
              placeholder="Nhập mật khẩu hiện tại"
              value={values.matKhauHienTai}
              onChange={(e) => updateField("matKhauHienTai", e.target.value)}
              error={errors.matKhauHienTai}
            />
          </div>
          <div>
            <PasswordField
              id={form.fieldId("matKhauMoi")}
              label="Mật khẩu mới"
              required
              autoComplete="new-password"
              placeholder={`Tối thiểu ${LIMITS.passwordMin} ký tự`}
              value={values.matKhauMoi}
              onChange={(e) => updateField("matKhauMoi", e.target.value)}
              error={errors.matKhauMoi}
            />
            {!errors.matKhauMoi && <PasswordStrength password={values.matKhauMoi} />}
          </div>
          <PasswordField
            id={form.fieldId("xacNhanMatKhauMoi")}
            label="Xác nhận mật khẩu mới"
            required
            autoComplete="new-password"
            placeholder="Nhập lại mật khẩu mới"
            value={values.xacNhanMatKhauMoi}
            onChange={(e) => updateField("xacNhanMatKhauMoi", e.target.value)}
            error={errors.xacNhanMatKhauMoi}
          />
        </div>
        <div className="flex justify-end border-t border-slate-100 pt-5">
          <SubmitButton loading={submitting} loadingText="Đang cập nhật..." fullWidth={false}>
            Cập nhật mật khẩu
          </SubmitButton>
        </div>
      </form>
    </Card>
  );
}
