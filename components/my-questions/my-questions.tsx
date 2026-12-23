"use client";

import { useState, type SubmitEvent } from "react";
import { Icon } from "@/components/icon";
import { Card } from "@/components/ui/card";
import { FormAlert, FormSuccess, SubmitButton, TextAreaField, TextField } from "@/components/ui/form-field";
import type { ThacMacTuVanResponse } from "@/lib/consultations";
import { formatDateTime } from "@/lib/format";
import { askQuestionAction } from "@/lib/api/customer-actions";
import { useForm } from "@/lib/use-form";
import { fieldRules, LIMITS, type Schema } from "@/lib/validation";

interface QuestionValues {
  email: string;
  noiDungCauHoi: string;
}

const schema: Schema<QuestionValues> = {
  email: fieldRules.optionalEmail(),
  noiDungCauHoi: fieldRules.question(),
};

type Filter = "all" | "waiting" | "answered";

interface MyQuestionsProps {
  questions: ThacMacTuVanResponse[];
  accountEmail: string | null;
}

export function MyQuestions({ questions: initial, accountEmail }: MyQuestionsProps) {
  const [questions, setQuestions] = useState(initial);
  const [filter, setFilter] = useState<Filter>("all");
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const form = useForm<QuestionValues>({ initialValues: { email: "", noiDungCauHoi: "" }, schema, idPrefix: "cau-hoi-" });
  const { values, errors, setField } = form;

  const waiting = questions.filter((q) => q.noiDungTraLoi === null).length;
  const visible = questions.filter(
    (q) => filter === "all" || (filter === "answered") === (q.noiDungTraLoi !== null),
  );

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);
    if (!form.validate()) return;
    setSubmitting(true);
    const result = await askQuestionAction({
      email: values.email.trim() || null,
      noiDungCauHoi: values.noiDungCauHoi.trim(),
    });
    setSubmitting(false);
    if (!result.ok) {
      form.setFormError(result.error.message);
      return;
    }
    setQuestions((prev) => [result.data, ...prev]);
    form.setValues({ email: values.email, noiDungCauHoi: "" });
    setFilter("all");
    setNotice(`Đã gửi câu hỏi. Câu trả lời sẽ được gửi tới ${result.data.email} và hiển thị tại đây.`);
  }

  const tabs: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: "Tất cả", count: questions.length },
    { id: "waiting", label: "Chờ trả lời", count: waiting },
    { id: "answered", label: "Đã trả lời", count: questions.length - waiting },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="space-y-4 lg:col-span-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Lọc câu hỏi">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id)}
              aria-pressed={filter === t.id}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition ${
                filter === t.id ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {t.label} <span className="tabular-nums opacity-80">{t.count}</span>
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <section className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-5 py-14 text-center shadow-sm">
            <div className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <Icon name="message" className="size-6" />
            </div>
            <p className="mt-3 font-medium text-slate-900">Không có câu hỏi nào</p>
          </section>
        ) : (
          <ul className="space-y-4">
            {visible.map((q) => (
              <li key={q.maCauHoi} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  {q.noiDungTraLoi ? (
                    <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                      Đã trả lời
                    </span>
                  ) : (
                    <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20">
                      Chờ trả lời
                    </span>
                  )}
                  <span className="text-xs tabular-nums text-slate-500">Gửi {formatDateTime(q.ngayTao)}</span>
                </div>
                <p className="mt-2 whitespace-pre-line font-medium text-slate-900">{q.noiDungCauHoi}</p>
                {q.noiDungTraLoi ? (
                  <div className="mt-3 rounded-xl bg-teal-50/60 px-4 py-3 text-sm">
                    <p className="whitespace-pre-line text-slate-700">{q.noiDungTraLoi}</p>
                    <p className="mt-2 text-xs text-slate-500">
                      {q.tenNhanVien ?? "Trung tâm"} · {formatDateTime(q.thoiGianTraLoi)}
                    </p>
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-slate-500">Câu trả lời sẽ được gửi tới {q.email}.</p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="h-fit lg:col-span-2">
        <Card title="Đặt câu hỏi mới" description="Đội ngũ tư vấn sẽ trả lời qua email trong giờ làm việc.">
          <div className="space-y-4 p-5">
            <FormAlert message={form.formError} />
            <FormSuccess message={notice} />
            <TextField
              id={form.fieldId("email")}
              label="Email nhận câu trả lời"
              type="email"
              icon="mail"
              maxLength={LIMITS.email}
              placeholder={accountEmail ?? "ban@email.com"}
              value={values.email}
              onChange={(e) => setField("email", e.target.value)}
              error={errors.email}
              hint={accountEmail ? `Bỏ trống để dùng email tài khoản ${accountEmail}` : undefined}
            />
            <TextAreaField
              id={form.fieldId("noiDungCauHoi")}
              label="Câu hỏi của bạn"
              required
              rows={5}
              maxChars={LIMITS.question}
              maxLength={LIMITS.question}
              placeholder="Ví dụ: Bé 6 tháng tuổi cần tiêm những mũi nào?"
              value={values.noiDungCauHoi}
              onChange={(e) => setField("noiDungCauHoi", e.target.value)}
              error={errors.noiDungCauHoi}
            />
            <SubmitButton loading={submitting} loadingText="Đang gửi...">
              Gửi câu hỏi
            </SubmitButton>
          </div>
        </Card>
      </form>
    </div>
  );
}
