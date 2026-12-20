"use client";

import { useState, type FormEvent } from "react";
import { Icon } from "@/components/icon";
import type { ThacMacTuVanRequest } from "@/lib/types";

type FieldErrors = Partial<Record<keyof ThacMacTuVanRequest, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_QUESTION = 2000;

function validateConsultation(values: ThacMacTuVanRequest): FieldErrors {
  const errors: FieldErrors = {};
  if (!values.email.trim()) errors.email = "Vui lòng nhập email để nhận câu trả lời";
  else if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = "Email không hợp lệ";
  else if (values.email.length > 100) errors.email = "Email tối đa 100 ký tự";
  if (!values.noiDungCauHoi.trim()) errors.noiDungCauHoi = "Nội dung câu hỏi không được để trống";
  else if (values.noiDungCauHoi.length > MAX_QUESTION)
    errors.noiDungCauHoi = `Nội dung câu hỏi tối đa ${MAX_QUESTION} ký tự`;
  return errors;
}

export function ConsultationForm() {
  const [values, setValues] = useState<ThacMacTuVanRequest>({ email: "", noiDungCauHoi: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  function updateField(field: keyof ThacMacTuVanRequest, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateConsultation(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 700));
    setSubmitting(false);
    setSent(true);
  }

  if (sent) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-teal-100 bg-teal-50 p-8 text-center">
        <div className="flex size-12 items-center justify-center rounded-full bg-teal-700 text-white">
          <Icon name="checkCircle" className="size-6" />
        </div>
        <p className="mt-4 font-semibold text-slate-900">Đã gửi câu hỏi thành công</p>
        <p className="mt-1 text-sm text-slate-600">
          Chuyên viên tư vấn sẽ trả lời qua email <strong>{values.email}</strong> trong thời gian sớm nhất.
        </p>
        <button
          type="button"
          onClick={() => {
            setValues({ email: values.email, noiDungCauHoi: "" });
            setSent(false);
          }}
          className="mt-5 text-sm font-semibold text-teal-700 hover:text-teal-800"
        >
          Gửi câu hỏi khác
        </button>
      </div>
    );
  }

  const inputBase =
    "w-full rounded-lg border bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4";
  const inputState = (hasError: boolean) =>
    hasError
      ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100"
      : "border-slate-300 focus:border-teal-600 focus:ring-teal-100";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <label htmlFor="consult-email" className="mb-1.5 block text-sm font-medium text-slate-700">
          Email nhận câu trả lời
        </label>
        <input
          id="consult-email"
          type="email"
          autoComplete="email"
          placeholder="ban@email.com"
          value={values.email}
          onChange={(e) => updateField("email", e.target.value)}
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "consult-email-error" : undefined}
          className={`h-11 ${inputBase} ${inputState(!!errors.email)}`}
        />
        {errors.email && (
          <p id="consult-email-error" className="mt-1.5 text-xs text-rose-600">
            {errors.email}
          </p>
        )}
      </div>
      <div>
        <label htmlFor="consult-question" className="mb-1.5 block text-sm font-medium text-slate-700">
          Câu hỏi của bạn
        </label>
        <textarea
          id="consult-question"
          rows={5}
          placeholder="Ví dụ: Bé 6 tháng tuổi cần tiêm những mũi nào?"
          value={values.noiDungCauHoi}
          onChange={(e) => updateField("noiDungCauHoi", e.target.value)}
          aria-invalid={!!errors.noiDungCauHoi}
          aria-describedby={errors.noiDungCauHoi ? "consult-question-error" : undefined}
          className={`resize-y py-2.5 ${inputBase} ${inputState(!!errors.noiDungCauHoi)}`}
        />
        <div className="mt-1.5 flex justify-between gap-4 text-xs">
          <span id="consult-question-error" className="text-rose-600">
            {errors.noiDungCauHoi}
          </span>
          <span className="shrink-0 text-slate-400">
            {values.noiDungCauHoi.length}/{MAX_QUESTION}
          </span>
        </div>
      </div>
      <button
        type="submit"
        disabled={submitting}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-teal-700 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 focus:outline-none focus:ring-4 focus:ring-teal-200 disabled:opacity-70"
      >
        {submitting ? (
          <>
            <Icon name="loader" className="size-4.5 animate-spin" />
            Đang gửi...
          </>
        ) : (
          "Gửi câu hỏi"
        )}
      </button>
    </form>
  );
}
