"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import { CheckboxField, FormAlert, SubmitButton, TextField } from "@/components/ui/form-field";
import { PasswordField } from "@/components/ui/password-field";
import type { LoginRequest } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { fieldRules, type Schema } from "@/lib/validation";

const schema: Schema<LoginRequest> = {
  tenDangNhap: fieldRules.loginUsername(),
  matKhau: fieldRules.loginPassword(),
};

export function LoginForm() {
  const router = useRouter();
  const form = useForm<LoginRequest>({ initialValues: { tenDangNhap: "", matKhau: "" }, schema });
  const { values, errors, setField } = form;
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;

    setSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 700));

    if (values.matKhau !== "123456") {
      form.setFormError("Tên đăng nhập hoặc mật khẩu không đúng");
      setSubmitting(false);
      return;
    }
    const username = values.tenDangNhap.trim().toLowerCase();
    const isStaff = username === "admin" || username.startsWith("nv.");
    router.push(isStaff ? "/dashboard" : "/profile");
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <FormAlert message={form.formError} />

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
