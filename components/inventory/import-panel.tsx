"use client";

import { useCallback, useState, type SubmitEvent } from "react";
import { Icon } from "@/components/icon";
import { Card } from "@/components/ui/card";
import {
  compactFieldClass,
  FieldRow,
  FormAlert,
  FormSuccess,
  secondaryButtonClass,
  SelectField,
  SubmitButton,
  TextField,
} from "@/components/ui/form-field";
import { formatCurrency, formatDate } from "@/lib/format";
import { importStockAction, type StockResult } from "@/lib/api/staff-inventory-actions";
import type { ImportStockRequest, KhoVacXinResponse, VacXinResponse } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { useDefaultToday, useTodayIso } from "@/lib/use-today";
import { fieldRules, LIMITS, type Schema } from "@/lib/validation";
import { ReceiptSummary } from "./stock-badges";

interface ImportFormValues {
  maVacXin: string;
  soLo: string;
  ngayNhan: string;
  hanSuDung: string;
  soLuong: string;
  donGiaNhap: string;
}

const initialValues: ImportFormValues = {
  maVacXin: "",
  soLo: "",
  ngayNhan: "",
  hanSuDung: "",
  soLuong: "",
  donGiaNhap: "",
};

const schema: Schema<ImportFormValues> = {
  maVacXin: fieldRules.vaccine(),
  soLo: fieldRules.lotNumber(),
  ngayNhan: fieldRules.receivedDate(),
  hanSuDung: fieldRules.expiryDate(),
  soLuong: fieldRules.stockQuantity(),
  donGiaNhap: fieldRules.importPrice(),
};

function newIdempotencyKey() {
  return crypto.randomUUID();
}

interface ImportPanelProps {
  vaccines: VacXinResponse[];
  lots: KhoVacXinResponse[];
  onImported: (result: StockResult) => void;
  onBack: () => void;
  /** Vaccine chosen up front, e.g. when coming from "Nhập lô đầu tiên" right after adding a vaccine. */
  initialVaccineId?: number | null;
}

export function ImportPanel({ vaccines, lots, onImported, onBack, initialVaccineId = null }: ImportPanelProps) {
  const preselected = initialVaccineId != null && vaccines.some((v) => v.maVacXin === initialVaccineId);
  const form = useForm<ImportFormValues>({
    initialValues: preselected ? { ...initialValues, maVacXin: String(initialVaccineId) } : initialValues,
    schema,
    idPrefix: "nhap-",
  });
  const { values, errors, setField } = form;
  const [submitting, setSubmitting] = useState(false);
  const [lastResult, setLastResult] = useState<StockResult | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState<string | null>(null);
  const today = useTodayIso();
  const tomorrow = useTodayIso(1);

  const applyDefaultReceivedDate = useCallback((value: string) => setField("ngayNhan", value), [setField]);
  useDefaultToday(values.ngayNhan, applyDefaultReceivedDate);

  const existingLot = lots.find(
    (l) => String(l.maVacXin) === values.maVacXin && l.soLo.toLowerCase() === values.soLo.trim().toLowerCase(),
  );
  const total = Number(values.soLuong || 0) * Number(values.donGiaNhap || 0);

  function updateField<K extends keyof ImportFormValues>(field: K, value: ImportFormValues[K]) {
    setLastResult(null);
    setIdempotencyKey(null);
    setField(field, value);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;
    const key = idempotencyKey ?? newIdempotencyKey();
    setIdempotencyKey(key);
    const request: ImportStockRequest = {
      maVacXin: Number(values.maVacXin),
      soLo: values.soLo.trim(),
      ngayNhan: values.ngayNhan || null,
      hanSuDung: values.hanSuDung,
      soLuong: Number(values.soLuong),
      donGiaNhap: Number(values.donGiaNhap),
    };
    setSubmitting(true);
    const result = await importStockAction(request, key);
    setSubmitting(false);
    if (!result.ok) {
      if (result.error.message.startsWith("Lô ")) form.setFieldError("hanSuDung", result.error.message);
      else form.setFormError(result.error.message);
      return;
    }
    onImported(result.data);
    setLastResult(result.data);
    setIdempotencyKey(null);
    form.setValues({ ...initialValues, ngayNhan: today ?? "" });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <form onSubmit={handleSubmit} noValidate className="space-y-6 lg:col-span-2">
        <FormAlert message={form.formError} />
        <FormSuccess
          message={
            lastResult
              ? `Đã nhập ${lastResult.receipt.soLuong} liều ${lastResult.receipt.tenVacXin} vào lô ${lastResult.receipt.soLo}.`
              : null
          }
        />
        <Card title="Thông tin lô nhập" description="Nhập cùng số lô của một vắc xin sẽ cộng vào lô hiện có.">
          <div className="space-y-4 p-5">
            <SelectField
              id={form.fieldId("maVacXin")}
              label="Vắc xin"
              required
              icon="vial"
              placeholder="Chọn vắc xin cần nhập"
              options={vaccines.map((v) => ({ value: String(v.maVacXin), label: `${v.tenVacXin} – ${v.nuocSanXuat ?? ""}` }))}
              value={values.maVacXin}
              onChange={(e) => updateField("maVacXin", e.target.value)}
              error={errors.maVacXin}
            />
            <FieldRow>
              <div className={compactFieldClass}>
                <TextField
                  id={form.fieldId("soLo")}
                  label="Số lô"
                  required
                  icon="package"
                  maxLength={LIMITS.lotNumber}
                  placeholder="vd: VT2612C"
                  value={values.soLo}
                  onChange={(e) => updateField("soLo", e.target.value.toUpperCase())}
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
                  onChange={(e) => updateField("ngayNhan", e.target.value)}
                  error={errors.ngayNhan}
                />
              </div>
              <div className={compactFieldClass}>
                <TextField
                  id={form.fieldId("hanSuDung")}
                  label="Hạn sử dụng"
                  required
                  type="date"
                  min={tomorrow}
                  value={values.hanSuDung}
                  onChange={(e) => updateField("hanSuDung", e.target.value)}
                  error={errors.hanSuDung}
                />
              </div>
            </FieldRow>
            {existingLot && (
              <p className="flex items-start gap-2 rounded-lg bg-sky-50 px-3 py-2.5 text-sm text-sky-800">
                <Icon name="alertCircle" className="mt-0.5 size-4 shrink-0" />
                Lô {existingLot.soLo} đã có trong kho (tồn {existingLot.soLuongTon}, hạn {formatDate(existingLot.hanSuDung)}).
                Số lượng nhập sẽ được cộng vào lô này; hạn sử dụng phải trùng khớp.
              </p>
            )}
            <FieldRow>
              <div className={compactFieldClass}>
                <TextField
                  id={form.fieldId("soLuong")}
                  label="Số lượng (liều)"
                  required
                  digitsOnly
                  maxLength={6}
                  placeholder="vd: 200"
                  value={values.soLuong}
                  onChange={(e) => updateField("soLuong", e.target.value)}
                  error={errors.soLuong}
                />
              </div>
              <div className="w-full sm:w-60">
                <TextField
                  id={form.fieldId("donGiaNhap")}
                  label="Đơn giá nhập (₫/liều)"
                  required
                  digitsOnly
                  fieldWidth="full"
                  maxLength={12}
                  placeholder="vd: 250000"
                  value={values.donGiaNhap}
                  onChange={(e) => updateField("donGiaNhap", e.target.value)}
                  error={errors.donGiaNhap}
                  hint={values.donGiaNhap ? formatCurrency(Number(values.donGiaNhap)) : undefined}
                />
              </div>
            </FieldRow>
            <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
              <span className="text-sm font-medium text-slate-600">Thành tiền</span>
              <span className="text-lg font-bold tabular-nums text-teal-800">{formatCurrency(total)}</span>
            </div>
          </div>
        </Card>
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button type="button" onClick={onBack} className={secondaryButtonClass}>
            <Icon name="chevronRight" className="size-4 rotate-180" />
            Quay lại
          </button>
          <SubmitButton loading={submitting} loadingText="Đang nhập kho..." fullWidth={false}>
            Nhập kho
          </SubmitButton>
        </div>
      </form>

      <div className="space-y-4">
        {lastResult ? (
          <ReceiptSummary receipt={lastResult.receipt} />
        ) : (
          <Card title="Lưu ý khi nhập kho">
            <ul className="space-y-3 p-5 text-sm text-slate-600">
              <li className="flex gap-2">
                <Icon name="checkCircle" className="mt-0.5 size-4 shrink-0 text-teal-700" />
                Kiểm tra số lô, hạn sử dụng trên bao bì trước khi nhập.
              </li>
              <li className="flex gap-2">
                <Icon name="checkCircle" className="mt-0.5 size-4 shrink-0 text-teal-700" />
                Không nhập lô đã hoặc sắp hết hạn trong hôm nay.
              </li>
              <li className="flex gap-2">
                <Icon name="checkCircle" className="mt-0.5 size-4 shrink-0 text-teal-700" />
                Bảo quản ngay ở 2 – 8°C sau khi nhập.
              </li>
              <li className="flex gap-2">
                <Icon name="checkCircle" className="mt-0.5 size-4 shrink-0 text-teal-700" />
                Phiếu nhập không sửa/xóa được sau khi lưu.
              </li>
            </ul>
          </Card>
        )}
      </div>
    </div>
  );
}
