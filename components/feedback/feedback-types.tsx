"use client";

import { useCallback, useState, type SubmitEvent } from "react";
import { Icon } from "@/components/icon";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FormAlert, FormSuccess, SubmitButton, TextField } from "@/components/ui/form-field";
import {
  FEEDBACK_MESSAGES,
  FEEDBACK_TYPE_LIMITS,
  feedbackTypeRules,
  mockDeleteFeedbackType,
  mockSaveFeedbackType,
  type LoaiPhanHoiResponse,
  type PhanHoiCapCaoResponse,
} from "@/lib/feedback";
import { formatNumber } from "@/lib/format";
import { useForm } from "@/lib/use-form";
import type { Schema } from "@/lib/validation";

const iconButton =
  "inline-flex size-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800";

interface TypeValues {
  tenPhanHoi: string;
}

const schema: Schema<TypeValues> = { tenPhanHoi: feedbackTypeRules.name() };

interface TypeFormProps {
  idPrefix: string;
  type: LoaiPhanHoiResponse | null;
  types: LoaiPhanHoiResponse[];
  onSaved: (type: LoaiPhanHoiResponse) => void;
  onCancel?: () => void;
}

function TypeForm({ idPrefix, type, types, onSaved, onCancel }: TypeFormProps) {
  const form = useForm<TypeValues>({ initialValues: { tenPhanHoi: type?.tenPhanHoi ?? "" }, schema, idPrefix });
  const { values, errors, setField } = form;
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;
    setSubmitting(true);
    const result = await mockSaveFeedbackType(values.tenPhanHoi.trim(), type, types);
    setSubmitting(false);
    if (!result.ok) {
      if (result.error.message === FEEDBACK_MESSAGES.duplicateTypeName) form.setFieldError("tenPhanHoi", result.error.message);
      else form.setFormError(result.error.message);
      return;
    }
    onSaved(result.data);
    if (!type) form.setValues({ tenPhanHoi: "" });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3">
      <FormAlert message={form.formError} />
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className="w-full sm:flex-1">
          <TextField
            id={form.fieldId("tenPhanHoi")}
            label={type ? "Tên loại phản hồi" : "Thêm loại phản hồi"}
            required
            maxLength={FEEDBACK_TYPE_LIMITS.name}
            placeholder="vd: Thời gian chờ đợi"
            value={values.tenPhanHoi}
            onChange={(e) => setField("tenPhanHoi", e.target.value)}
            error={errors.tenPhanHoi}
          />
        </div>
        <div className="flex gap-2 sm:pt-6.5">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex h-11 items-center rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Hủy
            </button>
          )}
          <SubmitButton loading={submitting} loadingText="Đang lưu..." fullWidth={false}>
            {type ? "Lưu" : (
              <>
                <Icon name="plus" className="size-4" />
                Thêm
              </>
            )}
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}

interface FeedbackTypesProps {
  types: LoaiPhanHoiResponse[];
  feedbacks: PhanHoiCapCaoResponse[];
  onChange: (types: LoaiPhanHoiResponse[]) => void;
}

export function FeedbackTypes({ types, feedbacks, onChange }: FeedbackTypesProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [pendingDelete, setPendingDelete] = useState<LoaiPhanHoiResponse | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const closeDialog = useCallback(() => setPendingDelete(null), []);
  const usage = (id: number) => feedbacks.filter((f) => f.maLoaiPhanHoi === id).length;

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    const result = await mockDeleteFeedbackType(pendingDelete);
    setDeleting(false);
    if (!result.ok) return;
    onChange(types.filter((t) => t.maLoaiPhanHoi !== pendingDelete.maLoaiPhanHoi));
    setNotice(`Đã xóa loại phản hồi "${pendingDelete.tenPhanHoi}".`);
    setPendingDelete(null);
  }

  return (
    <div className="space-y-4">
      <Card title="Loại phản hồi" description="Khách hàng chọn loại khi gửi góp ý tới ban giám đốc.">
        <div className="border-b border-slate-100 p-5">
          <TypeForm
            idPrefix="loai-moi-"
            type={null}
            types={types}
            onSaved={(t) => {
              onChange([...types, t]);
              setNotice(`Đã thêm loại phản hồi "${t.tenPhanHoi}".`);
            }}
          />
        </div>
        <ul className="divide-y divide-slate-100">
          {types.map((t) => (
            <li key={t.maLoaiPhanHoi} className="px-5 py-3">
              {editingId === t.maLoaiPhanHoi ? (
                <TypeForm
                  idPrefix={`loai-${t.maLoaiPhanHoi}-`}
                  type={t}
                  types={types}
                  onCancel={() => setEditingId(null)}
                  onSaved={(saved) => {
                    onChange(types.map((x) => (x.maLoaiPhanHoi === saved.maLoaiPhanHoi ? saved : x)));
                    setEditingId(null);
                    setNotice(`Đã đổi tên loại phản hồi thành "${saved.tenPhanHoi}".`);
                  }}
                />
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-slate-900">{t.tenPhanHoi}</p>
                    <p className="text-xs text-slate-500">{formatNumber(usage(t.maLoaiPhanHoi))} góp ý</p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      className={iconButton}
                      title="Đổi tên"
                      onClick={() => {
                        setNotice(null);
                        setEditingId(t.maLoaiPhanHoi);
                      }}
                    >
                      <Icon name="pencil" className="size-4.5" />
                      <span className="sr-only">Đổi tên</span>
                    </button>
                    <button
                      type="button"
                      className={`${iconButton} hover:bg-rose-50 hover:text-rose-600`}
                      title="Xóa loại phản hồi"
                      onClick={() => {
                        setNotice(null);
                        setPendingDelete(t);
                      }}
                    >
                      <Icon name="trash" className="size-4.5" />
                      <span className="sr-only">Xóa loại phản hồi</span>
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
        {types.length === 0 && (
          <p className="px-5 py-8 text-center text-sm text-slate-500">Chưa có loại phản hồi nào.</p>
        )}
      </Card>

      <FormSuccess message={notice} />

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Xóa loại phản hồi?"
        confirmLabel="Xóa loại"
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={closeDialog}
      >
        <p>
          Khách hàng sẽ không chọn được loại <strong>{pendingDelete?.tenPhanHoi}</strong> nữa.
          {pendingDelete && usage(pendingDelete.maLoaiPhanHoi) > 0 &&
            ` ${usage(pendingDelete.maLoaiPhanHoi)} góp ý cũ vẫn giữ loại này.`}
        </p>
      </ConfirmDialog>
    </div>
  );
}
