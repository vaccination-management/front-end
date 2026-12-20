"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icon";
import type { LoginRequest } from "@/lib/types";

type FieldErrors = Partial<Record<keyof LoginRequest, string>>;

function validateLogin(values: LoginRequest): FieldErrors {
  const errors: FieldErrors = {};
  if (!values.tenDangNhap.trim()) errors.tenDangNhap = "Tên đăng nhập không được để trống";
  if (!values.matKhau) errors.matKhau = "Mật khẩu không được để trống";
  return errors;
}

export function LoginForm() {
  const router = useRouter();
  const [values, setValues] = useState<LoginRequest>({ tenDangNhap: "", matKhau: "" });
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  function updateField(field: keyof LoginRequest, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors = validateLogin(values);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    setFormError(null);
    await new Promise((resolve) => setTimeout(resolve, 700));

    if (values.matKhau !== "123456") {
      setFormError("Tên đăng nhập hoặc mật khẩu không đúng");
      setSubmitting(false);
      return;
    }
    router.push("/dashboard");
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      {formError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <Icon name="alertCircle" className="mt-0.5 size-4 shrink-0" />
          <span>{formError}</span>
        </div>
      )}

      <div>
        <label htmlFor="tenDangNhap" className="mb-1.5 block text-sm font-medium text-slate-700">
          Tên đăng nhập
        </label>
        <div className="relative">
          <Icon
            name="user"
            className="pointer-events-none absolute left-3 top-1/2 size-4.5 -translate-y-1/2 text-slate-400"
          />
          <input
            id="tenDangNhap"
            name="tenDangNhap"
            autoComplete="username"
            autoFocus
            placeholder="Nhập tên đăng nhập"
            value={values.tenDangNhap}
            onChange={(e) => updateField("tenDangNhap", e.target.value)}
            aria-invalid={!!fieldErrors.tenDangNhap}
            aria-describedby={fieldErrors.tenDangNhap ? "tenDangNhap-error" : undefined}
            className={`h-11 w-full rounded-lg border bg-white pl-10 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 ${
              fieldErrors.tenDangNhap
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100"
                : "border-slate-300 focus:border-teal-600 focus:ring-teal-100"
            }`}
          />
        </div>
        {fieldErrors.tenDangNhap && (
          <p id="tenDangNhap-error" className="mt-1.5 text-xs text-rose-600">
            {fieldErrors.tenDangNhap}
          </p>
        )}
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label htmlFor="matKhau" className="block text-sm font-medium text-slate-700">
            Mật khẩu
          </label>
          <Link href="/forgot-password" className="text-sm font-medium text-teal-700 hover:text-teal-800">
            Quên mật khẩu?
          </Link>
        </div>
        <div className="relative">
          <Icon
            name="lock"
            className="pointer-events-none absolute left-3 top-1/2 size-4.5 -translate-y-1/2 text-slate-400"
          />
          <input
            id="matKhau"
            name="matKhau"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Nhập mật khẩu"
            value={values.matKhau}
            onChange={(e) => updateField("matKhau", e.target.value)}
            aria-invalid={!!fieldErrors.matKhau}
            aria-describedby={fieldErrors.matKhau ? "matKhau-error" : undefined}
            className={`h-11 w-full rounded-lg border bg-white pl-10 pr-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 ${
              fieldErrors.matKhau
                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100"
                : "border-slate-300 focus:border-teal-600 focus:ring-teal-100"
            }`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            className="absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <Icon name={showPassword ? "eyeOff" : "eye"} className="size-4.5" />
          </button>
        </div>
        {fieldErrors.matKhau && (
          <p id="matKhau-error" className="mt-1.5 text-xs text-rose-600">
            {fieldErrors.matKhau}
          </p>
        )}
      </div>

      <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-600">
        <input
          type="checkbox"
          checked={remember}
          onChange={(e) => setRemember(e.target.checked)}
          className="size-4 rounded border-slate-300 accent-teal-700"
        />
        Ghi nhớ đăng nhập trên thiết bị này
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-teal-700 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 focus:outline-none focus:ring-4 focus:ring-teal-200 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {submitting ? (
          <>
            <Icon name="loader" className="size-4.5 animate-spin" />
            Đang đăng nhập...
          </>
        ) : (
          "Đăng nhập"
        )}
      </button>
    </form>
  );
}
