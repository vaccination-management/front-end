"use client";

import Link from "next/link";
import { useEffect, useState, type SubmitEvent } from "react";
import { AuthResult, linkActionClass, primaryActionClass } from "@/components/auth/auth-result";
import { FormAlert, SubmitButton, TextField } from "@/components/ui/form-field";
import { forgotPasswordAction } from "@/lib/auth/actions";
import type { ForgotPasswordRequest } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { fieldRules, type Schema } from "@/lib/validation";

const RESEND_COOLDOWN_SECONDS = 60;

const schema: Schema<ForgotPasswordRequest> = {
  email: fieldRules.email(),
};

export function ForgotPasswordForm() {
  const form = useForm<ForgotPasswordRequest>({ initialValues: { email: "" }, schema });
  const { values, errors, setField } = form;
  const [submitting, setSubmitting] = useState(false);
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function sendResetLink() {
    setSubmitting(true);
    const result = await forgotPasswordAction({ email: values.email.trim() });
    setSubmitting(false);
    if (!result.ok) {
      if (result.errors?.email) form.setFieldError("email", result.errors.email);
      else form.setFormError(result.message);
      return;
    }
    setSentMessage(result.data.message);
    setCooldown(RESEND_COOLDOWN_SECONDS);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;
    await sendResetLink();
  }

  if (sentMessage) {
    return (
      <AuthResult
        icon="mail"
        tone="info"
        title="Kiểm tra hộp thư của bạn"
        actions={
          <>
            <Link href="/login" className={`${primaryActionClass} w-full`}>
              Quay lại đăng nhập
            </Link>
            <p className="text-sm text-slate-500">
              Chưa nhận được email?{" "}
              <button
                type="button"
                onClick={sendResetLink}
                disabled={cooldown > 0 || submitting}
                className={linkActionClass}
              >
                {submitting ? "Đang gửi..." : cooldown > 0 ? `Gửi lại sau ${cooldown}s` : "Gửi lại"}
              </button>
            </p>
            <button
              type="button"
              onClick={() => {
                setSentMessage(null);
                setCooldown(0);
              }}
              className={linkActionClass}
            >
              Dùng email khác
            </button>
          </>
        }
      >
        <p>{sentMessage}</p>
        <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 font-medium text-slate-800">{values.email.trim()}</p>
        <p className="mt-3 text-xs text-slate-500">
          Liên kết có hiệu lực trong 15 phút. Hãy kiểm tra cả thư mục Spam/Quảng cáo nếu không thấy email.
        </p>
      </AuthResult>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <FormAlert message={form.formError} />
      <TextField
        id={form.fieldId("email")}
        label="Email"
        required
        type="email"
        icon="mail"
        autoComplete="email"
        autoFocus
        placeholder="ban@email.com"
        value={values.email}
        onChange={(e) => setField("email", e.target.value)}
        error={errors.email}
      />
      <SubmitButton loading={submitting} loadingText="Đang gửi...">
        Gửi liên kết đặt lại mật khẩu
      </SubmitButton>
    </form>
  );
}
