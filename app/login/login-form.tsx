"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type SubmitEvent } from "react";
import { CheckboxField, FormAlert, SubmitButton, TextField } from "@/components/ui/form-field";
import { PasswordField } from "@/components/ui/password-field";
import { loginAction } from "@/lib/auth/actions";
import type { LoginRequest } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { fieldRules, type Schema } from "@/lib/validation";

const schema: Schema<LoginRequest> = {
  tenDangNhap: fieldRules.loginUsername(),
  matKhau: fieldRules.loginPassword(),
};

const EXPIRED_MESSAGE = "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";

export function LoginForm() {
  const params = useSearchParams();
  const next = params.get("next");
  const [showExpired, setShowExpired] = useState(params.get("reason") === "expired");
  const form = useForm<LoginRequest>({ initialValues: { tenDangNhap: "", matKhau: "" }, schema });
  const { values, errors, setField } = form;
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { setValues, setFormError } = form;

  useEffect(
    () => () => {
      setValues((prev) => ({ ...prev, matKhau: "" }));
      setFormError(null);
      setSubmitting(false);
    },
    [setValues, setFormError],
  );

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;

    setShowExpired(false);
    setSubmitting(true);
    const failure = await loginAction(
      { tenDangNhap: values.tenDangNhap.trim(), matKhau: values.matKhau },
      remember,
      next,
    );
    if (!failure) return;
    setSubmitting(false);
    const fieldErrors = Object.entries(failure.fieldErrors ?? {}) as [keyof LoginRequest, string][];
    if (fieldErrors.length > 0) for (const [field, message] of fieldErrors) form.setFieldError(field, message);
    else form.setFormError(failure.message);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <FormAlert message={form.formError ?? (showExpired ? EXPIRED_MESSAGE : null)} />

      <TextField
        id={form.fieldId("tenDangNhap")}
        label="Tên đăng nhập"
        required
        icon="user"
        autoComplete="username"
        autoFocus
        placeholder="Nhập tên đăng nhập"
        value={values.tenDangNhap}
        onChange={(e) => setField("tenDangNhap", e.target.value)}
        error={errors.tenDangNhap}
      />

      <PasswordField
        id={form.fieldId("matKhau")}
        label="Mật khẩu"
        required
        autoComplete="current-password"
        placeholder="Nhập mật khẩu"
        value={values.matKhau}
        onChange={(e) => setField("matKhau", e.target.value)}
        error={errors.matKhau}
        labelAction={
          <Link href="/forgot-password" className="text-sm font-medium text-teal-700 hover:text-teal-800">
            Quên mật khẩu?
          </Link>
        }
      />

      <CheckboxField id="ghiNho" checked={remember} onChange={setRemember}>
        Ghi nhớ đăng nhập trên thiết bị này
      </CheckboxField>

      <SubmitButton loading={submitting} loadingText="Đang đăng nhập...">
        Đăng nhập
      </SubmitButton>
    </form>
  );
}
