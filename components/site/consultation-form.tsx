"use client";

import { useState, type SubmitEvent } from "react";
import { Icon } from "@/components/icon";
import { FormAlert, SubmitButton, TextAreaField, TextField } from "@/components/ui/form-field";
import { askQuestionAction } from "@/lib/api/customer-actions";
import type { ThacMacTuVanRequest } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { fieldRules, LIMITS, type Schema } from "@/lib/validation";

const schema: Schema<ThacMacTuVanRequest> = {
  email: fieldRules.email(),
  noiDungCauHoi: fieldRules.question(),
};

export function ConsultationForm() {
  const form = useForm<ThacMacTuVanRequest>({
    initialValues: { email: "", noiDungCauHoi: "" },
    schema,
    idPrefix: "tu-van-",
  });
  const { values, errors, setField } = form;
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;
    setSubmitting(true);
    const result = await askQuestionAction({
      email: values.email.trim(),
      noiDungCauHoi: values.noiDungCauHoi.trim(),
    });
    setSubmitting(false);
    if (!result.ok) {
      const fieldErrors = Object.entries(result.error.errors ?? {}).filter(([name]) => name in values) as [
        keyof ThacMacTuVanRequest,
        string,
      ][];
      if (fieldErrors.length > 0) for (const [name, message] of fieldErrors) form.setFieldError(name, message);
      else form.setFormError(result.error.message);
      return;
    }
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
            setField("noiDungCauHoi", "");
            setSent(false);
          }}
          className="mt-5 text-sm font-semibold text-teal-700 hover:text-teal-800"
        >
          Gửi câu hỏi khác
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <FormAlert message={form.formError} />
      <TextField
        id={form.fieldId("email")}
        label="Email nhận câu trả lời"
        required
        type="email"
        icon="mail"
        autoComplete="email"
        placeholder="ban@email.com"
        value={values.email}
        onChange={(e) => setField("email", e.target.value)}
        error={errors.email}
      />
      <TextAreaField
        id={form.fieldId("noiDungCauHoi")}
        label="Câu hỏi của bạn"
        required
        rows={5}
        maxChars={LIMITS.question}
        placeholder="Ví dụ: Bé 6 tháng tuổi cần tiêm những mũi nào?"
        value={values.noiDungCauHoi}
        onChange={(e) => setField("noiDungCauHoi", e.target.value)}
        error={errors.noiDungCauHoi}
      />
      <SubmitButton loading={submitting} loadingText="Đang gửi...">
        Gửi câu hỏi
      </SubmitButton>
    </form>
  );
}
