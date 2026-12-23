"use client";

import { useState, type SubmitEvent } from "react";
import { Icon } from "@/components/icon";
import { Card } from "@/components/ui/card";
import { FormAlert, FormSuccess, SelectField, SubmitButton, TextAreaField } from "@/components/ui/form-field";
import type { LoaiPhanHoiResponse, PhanHoiCapCaoResponse } from "@/lib/feedback";
import { formatDateTime } from "@/lib/format";
import { submitDirectorFeedbackAction } from "@/lib/api/customer-actions";
import { MY_FEEDBACK_LIMITS, myFeedbackRules } from "@/lib/my-feedback";
import { useForm } from "@/lib/use-form";
import type { Schema } from "@/lib/validation";

interface FeedbackValues {
  maLoaiPhanHoi: string;
  noiDung: string;
}

const schema: Schema<FeedbackValues> = {
  maLoaiPhanHoi: myFeedbackRules.type(),
  noiDung: myFeedbackRules.content(),
};

interface MyFeedbackProps {
  feedbacks: PhanHoiCapCaoResponse[];
  types: LoaiPhanHoiResponse[];
}

export function MyFeedback({ feedbacks: initial, types }: MyFeedbackProps) {
  const [feedbacks, setFeedbacks] = useState(initial);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const form = useForm<FeedbackValues>({ initialValues: { maLoaiPhanHoi: "", noiDung: "" }, schema, idPrefix: "gop-y-" });
  const { values, errors, setField } = form;

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice(null);
    if (!form.validate()) return;
    setSubmitting(true);
    const result = await submitDirectorFeedbackAction({
      maLoaiPhanHoi: Number(values.maLoaiPhanHoi),
      noiDung: values.noiDung.trim(),
    });
    setSubmitting(false);
    if (!result.ok) {
      form.setFormError(result.error.message);
      return;
    }
    setFeedbacks((prev) => [result.data, ...prev]);
    form.setValues({ maLoaiPhanHoi: "", noiDung: "" });
    setNotice("Đã gửi góp ý tới ban giám đốc. Cảm ơn bạn đã giúp trung tâm phục vụ tốt hơn.");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <form onSubmit={handleSubmit} noValidate className="h-fit lg:col-span-3">
        <Card title="Gửi góp ý" description="Góp ý được gửi trực tiếp tới ban giám đốc trung tâm.">
          <div className="space-y-4 p-5">
            <FormAlert message={form.formError} />
            <FormSuccess message={notice} />
            <div className="max-w-sm">
              <SelectField
                id={form.fieldId("maLoaiPhanHoi")}
                label="Loại góp ý"
                required
                placeholder="Chọn loại góp ý"
                options={types.map((t) => ({ value: String(t.maLoaiPhanHoi), label: t.tenPhanHoi }))}
                value={values.maLoaiPhanHoi}
                onChange={(e) => setField("maLoaiPhanHoi", e.target.value)}
                error={errors.maLoaiPhanHoi}
              />
            </div>
            <TextAreaField
              id={form.fieldId("noiDung")}
              label="Nội dung"
              required
              rows={6}
              maxChars={MY_FEEDBACK_LIMITS.content}
              maxLength={MY_FEEDBACK_LIMITS.content}
              placeholder="Chia sẻ trải nghiệm của bạn: điều bạn hài lòng hoặc điều trung tâm cần cải thiện."
              value={values.noiDung}
              onChange={(e) => setField("noiDung", e.target.value)}
              error={errors.noiDung}
            />
            <div className="flex justify-end">
              <SubmitButton loading={submitting} loadingText="Đang gửi..." fullWidth={false}>
                <Icon name="messageHeart" className="size-4" />
                Gửi góp ý
              </SubmitButton>
            </div>
          </div>
        </Card>
      </form>

      <Card title="Góp ý đã gửi" description={`${feedbacks.length} góp ý`} className="h-fit lg:col-span-2">
        {feedbacks.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-slate-500">Bạn chưa gửi góp ý nào.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {feedbacks.map((f) => (
              <li key={f.maPhanHoiCapCao} className="px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700 ring-1 ring-inset ring-sky-600/20">
                    {f.tenLoaiPhanHoi}
                  </span>
                  <span className="text-xs tabular-nums text-slate-500">{formatDateTime(f.ngayGui)}</span>
                </div>
                <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{f.noiDung}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
