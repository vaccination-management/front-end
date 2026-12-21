"use client";

import { useState, type SubmitEvent } from "react";
import { Icon } from "@/components/icon";
import { Card } from "@/components/ui/card";
import {
  compactFieldClass,
  FieldRow,
  FormAlert,
  FormSuccess,
  secondaryButtonClass,
  SubmitButton,
  TextField,
} from "@/components/ui/form-field";
import { formatDate, formatNumber } from "@/lib/format";
import { mockUpdateLot } from "@/lib/mock-api";
import type { KhoVacXinResponse } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { useTodayIso } from "@/lib/use-today";
import { fieldRules, LIMITS, type Schema } from "@/lib/validation";
import { LotStatusBadge } from "./stock-badges";

interface LotEditValues {
  soLo: string;
  ngayNhan: string;
  hanSuDung: string;
}

const schema: Schema<LotEditValues> = {
  soLo: fieldRules.lotNumber(),
  ngayNhan: fieldRules.receivedDate(),
  hanSuDung: fieldRules.lotExpiryDate(),
};

interface LotEditPanelProps {
  lot: KhoVacXinResponse;
  lots: KhoVacXinResponse[];
  onSaved: (lot: KhoVacXinResponse) => void;
  onBack: () => void;
}

export function LotEditPanel({ lot, lots, onSaved, onBack }: LotEditPanelProps) {
  const form = useForm<LotEditValues>({
    initialValues: { soLo: lot.soLo, ngayNhan: lot.ngayNhan ?? "", hanSuDung: lot.hanSuDung },
    schema,
    idPrefix: "sua-lo-",
  });
  const { values, errors, setField } = form;
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState<KhoVacXinResponse | null>(null);
  const today = useTodayIso();
  const current = saved ?? lot;

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;
    setSubmitting(true);
    const result = await mockUpdateLot(
      lot,
      { soLo: values.soLo.trim(), ngayNhan: values.ngayNhan || null, hanSuDung: values.hanSuDung },
      lots,
    );
    setSubmitting(false);
    if (!result.ok) {
      if (result.error.status === 409) form.setFieldError("soLo", result.error.message);
      else form.setFormError(result.error.message);
      return;
    }
    setSaved(result.data);
    onSaved(result.data);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form onSubmit={handleSubmit} noValidate className="space-y-6 lg:col-span-2">
        <FormAlert message={form.formError} />
        <FormSuccess message={saved ? `Đã cập nhật lô ${saved.soLo} của ${saved.tenVacXin}.` : null} />
        <Card
          title="Sửa thông tin lô"
          description="Chỉ sửa được số lô, ngày nhận và hạn sử dụng. Tồn kho chỉ thay đổi qua phiếu nhập/xuất."
        >
          <div className="space-y-4 p-5">
            <FieldRow>
              <div className={compactFieldClass}>
                <TextField
                  id={form.fieldId("soLo")}
                  label="Số lô"
                  required
                  icon="package"
                  maxLength={LIMITS.lotNumber}
                  value={values.soLo}
                  onChange={(e) => setField("soLo", e.target.value.toUpperCase())}
                  error={errors.soLo}
                />
              </div>
              <div className={compactFieldClass}>
                <TextField
                  id={form.fieldId("ngayNhan")}
                  label="Ngày nhận"
                  type="date"
                  max={today}
                  value={values.ngayNhan}
                  onChange={(e) => setField("ngayNhan", e.target.value)}
                  error={errors.ngayNhan}
                />
              </div>
              <div className={compactFieldClass}>
                <TextField
                  id={form.fieldId("hanSuDung")}
                  label="Hạn sử dụng"
                  required
                  type="date"
                  value={values.hanSuDung}
                  onChange={(e) => setField("hanSuDung", e.target.value)}
                  error={errors.hanSuDung}
                />
              </div>
            </FieldRow>
            {today && values.hanSuDung && values.hanSuDung < today && (
              <p className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2.5 text-sm text-amber-800">
                <Icon name="alertTriangle" className="mt-0.5 size-4 shrink-0" />
                Hạn sử dụng đã qua, lô sẽ chuyển sang tình trạng hết hạn và không xuất được nữa.
              </p>
            )}
          </div>
        </Card>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onBack} className={secondaryButtonClass}>
            <Icon name="chevronRight" className="size-4 rotate-180" />
            Quay lại
          </button>
          <SubmitButton loading={submitting} loadingText="Đang lưu..." fullWidth={false}>
            Lưu thay đổi
          </SubmitButton>
        </div>
      </form>

      <Card title="Lô đang sửa">
        <dl className="divide-y divide-slate-100 text-sm">
          {(
            [
              ["Mã lô", `LK-${current.maLoKho}`],
              ["Vắc xin", current.tenVacXin],
              ["Loại vắc xin", current.loaiVacXin ?? "—"],
              ["Nước sản xuất", current.nuocSanXuat ?? "—"],
              ["Số lô", current.soLo],
              ["Ngày nhận", formatDate(current.ngayNhan)],
              ["Hạn sử dụng", formatDate(current.hanSuDung)],
              ["Tồn kho", `${formatNumber(current.soLuongTon)} liều`],
            ] as [string, string][]
          ).map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 px-5 py-2.5">
              <dt className="text-slate-500">{label}</dt>
              <dd className="text-right font-medium tabular-nums text-slate-900">{value}</dd>
            </div>
          ))}
          <div className="flex items-center justify-between gap-4 px-5 py-2.5">
            <dt className="text-slate-500">Tình trạng</dt>
            <dd>
              <LotStatusBadge status={current.tinhTrang} />
            </dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}
