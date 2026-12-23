"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import { AuthResult, primaryActionClass } from "@/components/auth/auth-result";
import { Icon } from "@/components/icon";
import { FormAlert, SubmitButton } from "@/components/ui/form-field";
import { PasswordField } from "@/components/ui/password-field";
import { PasswordStrength } from "@/components/ui/password-strength";
import { resetPasswordAction } from "@/lib/auth/actions";
import { INVALID_RESET_TOKEN } from "@/lib/auth/messages";
import type { ResetPasswordRequest } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { fieldRules, LIMITS, MESSAGES, type Schema } from "@/lib/validation";

type ResetPasswordValues = Omit<ResetPasswordRequest, "token">;

const schema: Schema<ResetPasswordValues> = {
  matKhauMoi: fieldRules.password("Mật khẩu mới"),
  xacNhanMatKhauMoi: fieldRules.confirmPassword<ResetPasswordValues>("matKhauMoi", "mật khẩu mới"),
};

function InvalidLink({ message }: { message: string }) {
  return (
    <AuthResult
      icon="alertTriangle"
      tone="danger"
      title="Liên kết không còn hiệu lực"
      actions={
        <Link href="/forgot-password" className={`${primaryActionClass} w-full`}>
          Gửi lại liên kết mới
        </Link>
      }
    >
      <p>{message}. Liên kết chỉ dùng được một lần và có thời hạn, vui lòng yêu cầu liên kết mới.</p>
    </AuthResult>
  );
}

export function ResetPasswordForm() {
  const token = useSearchParams().get("token")?.trim() ?? "";
  const form = useForm<ResetPasswordValues>({
    initialValues: { matKhauMoi: "", xacNhanMatKhauMoi: "" },
    schema,
  });
  const { values, errors, setField } = form;
  const [submitting, setSubmitting] = useState(false);
  const [tokenError, setTokenError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;

    setSubmitting(true);
    const result = await resetPasswordAction({ token, ...values });
    setSubmitting(false);

    if (result.ok) {
      setSuccessMessage(result.data.message);
      return;
    }
    if (result.message === INVALID_RESET_TOKEN || result.errors?.token) {
      setTokenError(INVALID_RESET_TOKEN);
      return;
    }
    const { matKhauMoi, xacNhanMatKhauMoi } = result.errors ?? {};
    if (matKhauMoi || xacNhanMatKhauMoi) {
      form.setErrors({ matKhauMoi, xacNhanMatKhauMoi });
      return;
    }
    if (result.message === MESSAGES.passwordMismatch) {
      form.setFieldError("xacNhanMatKhauMoi", result.message);
      return;
    }
    form.setFormError(result.message);
  }

  if (!token) return <InvalidLink message={INVALID_RESET_TOKEN} />;
  if (tokenError) return <InvalidLink message={tokenError} />;

  if (successMessage) {
    return (
      <AuthResult
        icon="checkCircle"
        tone="success"
        title="Đặt lại mật khẩu thành công"
        actions={
          <Link href="/login" className={`${primaryActionClass} w-full`}>
            Đăng nhập ngay
            <Icon name="arrowRight" className="size-4" />
          </Link>
        }
      >
        <p>{successMessage}</p>
      </AuthResult>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <FormAlert message={form.formError} />
      <div>
        <PasswordField
          id={form.fieldId("matKhauMoi")}
          label="Mật khẩu mới"
          required
          autoComplete="new-password"
          autoFocus
          placeholder={`Tối thiểu ${LIMITS.passwordMin} ký tự`}
          value={values.matKhauMoi}
          onChange={(e) => setField("matKhauMoi", e.target.value)}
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
        onChange={(e) => setField("xacNhanMatKhauMoi", e.target.value)}
        error={errors.xacNhanMatKhauMoi}
      />
      <SubmitButton loading={submitting} loadingText="Đang lưu...">
        Lưu mật khẩu mới
      </SubmitButton>
    </form>
  );
}
