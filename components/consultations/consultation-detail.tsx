"use client";

import Link from "next/link";
import { useCallback, useState, type SubmitEvent } from "react";
import { AuthResult, primaryActionClass } from "@/components/auth/auth-result";
import { PageHeader } from "@/components/dashboard/page-header";
import { Icon } from "@/components/icon";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  FormAlert,
  FormSuccess,
  secondaryButtonClass,
  SubmitButton,
  TextAreaField,
} from "@/components/ui/form-field";
import {
  consultationRules,
  type ThacMacTuVanResponse,
} from "@/lib/consultations";
import { answerConsultationAction, deleteConsultationAction, updateConsultationFaqAction } from "@/lib/api/staff-care-actions";
import { formatDateTime } from "@/lib/format";
import { useForm } from "@/lib/use-form";
import { LIMITS, type Schema } from "@/lib/validation";
import { AnswerBadge } from "./consultation-list";

const dangerButtonClass =
  "inline-flex h-10 items-center gap-2 rounded-lg border border-rose-200 bg-white px-4 text-sm font-medium text-rose-600 shadow-sm transition hover:bg-rose-50";

interface AnswerValues {
  noiDungTraLoi: string;
}

const schema: Schema<AnswerValues> = { noiDungTraLoi: consultationRules.answer() };

interface ConsultationDetailProps {
  question: ThacMacTuVanResponse;
  canDelete: boolean;
}

export function ConsultationDetail({ question: initial, canDelete }: ConsultationDetailProps) {
  const [question, setQuestion] = useState(initial);
  const [editing, setEditing] = useState(initial.noiDungTraLoi === null);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [faqBusy, setFaqBusy] = useState(false);
  const [faqError, setFaqError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const closeDialog = useCallback(() => setConfirming(false), []);
  const form = useForm<AnswerValues>({ initialValues: { noiDungTraLoi: initial.noiDungTraLoi ?? "" }, schema });
  const { values, errors, setField } = form;
  const answered = question.noiDungTraLoi !== null;

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;
    setSubmitting(true);
    const result = await answerConsultationAction(question, values.noiDungTraLoi.trim());
    setSubmitting(false);
    if (!result.ok) {
      form.setFormError(result.error.message);
      return;
    }
    setNotice(`${answered ? "Đã cập nhật câu trả lời" : "Đã trả lời"} và gửi email tới ${question.email}.`);
    setQuestion(result.data);
    setEditing(false);
  }

  async function toggleFaq() {
    setFaqBusy(true);
    setFaqError(null);
    setNotice(null);
    const result = await updateConsultationFaqAction(question, !question.laCauHoiThuongGap);
    setFaqBusy(false);
    if (!result.ok) {
      setFaqError(result.error.message);
      return;
    }
    setQuestion(result.data);
    setNotice(
      result.data.laCauHoiThuongGap
        ? "Đã đưa câu hỏi vào mục Hỏi đáp trên trang chủ (ẩn email và họ tên người hỏi)."
        : "Đã bỏ câu hỏi khỏi mục Hỏi đáp trên trang chủ.",
    );
  }

  async function confirmDelete() {
    setDeleting(true);
    const result = await deleteConsultationAction(question);
    setDeleting(false);
    if (!result.ok) return;
    setConfirming(false);
    setDeleted(true);
  }

  if (deleted) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <PageHeader title="Đã xóa câu hỏi" backHref="/consultations" backLabel="Quay lại danh sách câu hỏi" />
        <Card title="Xóa câu hỏi">
          <div className="p-6">
            <AuthResult
              icon="checkCircle"
              tone="success"
              title="Đã xóa câu hỏi"
              actions={
                <Link href="/consultations" className={primaryActionClass}>
                  Về danh sách câu hỏi
                </Link>
              }
            >
              <p>Câu hỏi #{question.maCauHoi} không còn hiển thị trong danh sách và mục Hỏi đáp.</p>
            </AuthResult>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        title={`Câu hỏi #${question.maCauHoi}`}
        description={`${question.tenNguoiDung ?? "Khách vãng lai"} · gửi lúc ${formatDateTime(question.ngayTao)}`}
        backHref="/consultations"
        backLabel="Quay lại danh sách câu hỏi"
        actions={
          canDelete && (
            <button type="button" className={dangerButtonClass} onClick={() => setConfirming(true)}>
              <Icon name="trash" className="size-4" />
              Xóa câu hỏi
            </button>
          )
        }
      />

      <FormSuccess message={notice} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card title="Nội dung câu hỏi" headerExtra={<AnswerBadge question={question} />}>
            <p className="whitespace-pre-line px-5 py-4 text-slate-800">{question.noiDungCauHoi}</p>
          </Card>

          {editing ? (
            <form onSubmit={handleSubmit} noValidate>
              <Card
                title={answered ? "Sửa câu trả lời" : "Trả lời"}
                description={`Câu trả lời được gửi qua email tới ${question.email}.`}
              >
                <div className="space-y-4 p-5">
                  <FormAlert message={form.formError} />
                  <TextAreaField
                    id={form.fieldId("noiDungTraLoi")}
                    label="Nội dung trả lời"
                    required
                    rows={7}
                    maxChars={LIMITS.question}
                    maxLength={LIMITS.question}
                    placeholder="Trả lời ngắn gọn, dễ hiểu; khuyên khách liên hệ bác sĩ khi cần khám sàng lọc."
                    value={values.noiDungTraLoi}
                    onChange={(e) => setField("noiDungTraLoi", e.target.value)}
                    error={errors.noiDungTraLoi}
                  />
                  <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    {answered ? (
                      <button
                        type="button"
                        className={secondaryButtonClass}
                        onClick={() => {
                          setField("noiDungTraLoi", question.noiDungTraLoi ?? "");
                          setEditing(false);
                        }}
                      >
                        Hủy
                      </button>
                    ) : (
                      <Link href="/consultations" className={secondaryButtonClass}>
                        <Icon name="chevronRight" className="size-4 rotate-180" />
                        Quay lại
                      </Link>
                    )}
                    <SubmitButton loading={submitting} loadingText="Đang gửi..." fullWidth={false}>
                      <Icon name="mail" className="size-4" />
                      {answered ? "Lưu và gửi lại email" : "Gửi câu trả lời"}
                    </SubmitButton>
                  </div>
                </div>
              </Card>
            </form>
          ) : (
            <Card
              title="Câu trả lời"
              headerExtra={
                <button
                  type="button"
                  className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-teal-700 hover:text-teal-800"
                  onClick={() => {
                    setNotice(null);
                    setEditing(true);
                  }}
                >
                  <Icon name="pencil" className="size-4" />
                  Sửa
                </button>
              }
            >
              <div className="px-5 py-4">
                <p className="whitespace-pre-line text-slate-800">{question.noiDungTraLoi}</p>
                <p className="mt-3 text-xs text-slate-500">
                  {question.tenNhanVien ?? "Nhân viên"} · {formatDateTime(question.thoiGianTraLoi)}
                </p>
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card title="Người hỏi">
            <dl className="space-y-3 p-5 text-sm">
              <div>
                <dt className="text-xs text-slate-500">Họ tên</dt>
                <dd className="mt-0.5 font-medium text-slate-900">
                  {question.maNguoiDung ? (
                    <Link href={`/customers/${question.maNguoiDung}`} className="hover:text-teal-700">
                      {question.tenNguoiDung}
                    </Link>
                  ) : (
                    <span className="font-normal text-slate-500">Khách chưa đăng nhập</span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Email nhận trả lời</dt>
                <dd className="mt-0.5 break-words font-medium text-slate-900">{question.email}</dd>
              </div>
            </dl>
          </Card>

          <Card title="Câu hỏi thường gặp" description="Hiển thị ở mục Hỏi đáp trên trang chủ.">
            <div className="space-y-3 p-5">
              <label className={`flex items-center justify-between gap-4 ${answered ? "cursor-pointer" : "cursor-not-allowed"}`}>
                <span className="text-sm font-medium text-slate-700">Đưa vào FAQ</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={question.laCauHoiThuongGap}
                  disabled={faqBusy || (!answered && !question.laCauHoiThuongGap)}
                  onClick={toggleFaq}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition disabled:cursor-not-allowed disabled:opacity-50 ${
                    question.laCauHoiThuongGap ? "bg-teal-700" : "bg-slate-300"
                  }`}
                >
                  <span
                    className={`inline-block size-5 rounded-full bg-white shadow transition ${
                      question.laCauHoiThuongGap ? "translate-x-5.5" : "translate-x-0.5"
                    }`}
                  />
                </button>
              </label>
              <p className="text-xs text-slate-500">
                {answered
                  ? "Chỉ hiển thị câu hỏi và câu trả lời, không hiển thị email hay họ tên người hỏi."
                  : "Cần trả lời câu hỏi trước khi đưa vào câu hỏi thường gặp."}
              </p>
              {faqError && <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{faqError}</p>}
            </div>
          </Card>
        </div>
      </div>

      <ConfirmDialog
        open={confirming}
        title="Xóa câu hỏi?"
        confirmLabel="Xóa câu hỏi"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={closeDialog}
      >
        <p>
          Câu hỏi #{question.maCauHoi} sẽ bị ẩn khỏi danh sách
          {question.laCauHoiThuongGap ? " và mục Hỏi đáp trên trang chủ" : ""}.
        </p>
      </ConfirmDialog>
    </div>
  );
}
