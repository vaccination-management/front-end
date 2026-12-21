"use client";

import Link from "next/link";
import { useCallback, useState, type SubmitEvent } from "react";
import { AuthResult, primaryActionClass } from "@/components/auth/auth-result";
import { Icon } from "@/components/icon";
import { Card } from "@/components/ui/card";
import {
  FieldRow,
  FormAlert,
  secondaryButtonClass,
  SelectField,
  SubmitButton,
  TextAreaField,
  TextField,
} from "@/components/ui/form-field";
import { formatDateTime } from "@/lib/format";
import { mockAddVaccinationHistory } from "@/lib/mock-medical";
import type { HoSoBenhAnResponse, LichSuTiemKeDonResponse, VacXinResponse } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { useDefaultToday, useNowIsoDateTime } from "@/lib/use-today";
import { fieldRules, LIMITS, MESSAGES, rules, type Schema } from "@/lib/validation";

interface HistoryValues {
  maVacXin: string;
  thoiGianTiem: string;
  diaDiem: string;
  lieuLuong: string;
  phanUngSauTiem: string;
  thoiGianTiemTiepTheo: string;
}

const schema: Schema<HistoryValues> = {
  maVacXin: fieldRules.vaccine(),
  thoiGianTiem: fieldRules.shotTime(),
  diaDiem: [rules.maxLength<HistoryValues>(LIMITS.place, MESSAGES.placeMax)],
  lieuLuong: fieldRules.dose(),
  phanUngSauTiem: fieldRules.reaction(),
  thoiGianTiemTiepTheo: fieldRules.nextDoseAfter<HistoryValues>("thoiGianTiem"),
};

const blankToNull = (value: string) => (value.trim() ? value.trim() : null);

export function HistoryForm({ record, vaccines }: { record: HoSoBenhAnResponse; vaccines: VacXinResponse[] }) {
  const backHref = `/medical-records/${record.maHoSo}`;
  const form = useForm<HistoryValues>({
    initialValues: { maVacXin: "", thoiGianTiem: "", diaDiem: "", lieuLuong: "", phanUngSauTiem: "", thoiGianTiemTiepTheo: "" },
    schema,
  });
  const { values, errors, setField } = form;
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState<LichSuTiemKeDonResponse | null>(null);
  const now = useNowIsoDateTime();
  const vaccine = vaccines.find((v) => String(v.maVacXin) === values.maVacXin);
  const applyDefaultTime = useCallback((value: string) => setField("thoiGianTiem", value), [setField]);
  useDefaultToday(values.thoiGianTiem, applyDefaultTime, "now");

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;
    setSubmitting(true);
    const result = await mockAddVaccinationHistory(record, {
      maVacXin: Number(values.maVacXin),
      thoiGianTiem: `${values.thoiGianTiem}:00`,
      diaDiem: blankToNull(values.diaDiem),
      lieuLuong: blankToNull(values.lieuLuong),
      phanUngSauTiem: blankToNull(values.phanUngSauTiem),
      thoiGianTiemTiepTheo: values.thoiGianTiemTiepTheo ? `${values.thoiGianTiemTiepTheo}:00` : null,
    });
    setSubmitting(false);
    if (!result.ok) {
      form.setFormError(result.error.message);
      return;
    }
    setSaved(result.data);
  }

  if (saved) {
    return (
      <Card title="Đã ghi nhận mũi tiêm">
        <div className="p-6">
          <AuthResult
            icon="checkCircle"
            tone="success"
            title="Ghi nhận mũi tiêm thành công"
            actions={
              <Link href={backHref} className={primaryActionClass}>
                Về hồ sơ bệnh án
              </Link>
            }
          >
            <p>
              <strong className="text-slate-900">{saved.tenVacXin}</strong> · {formatDateTime(saved.thoiGianTiem)}
            </p>
            {saved.thoiGianTiemTiepTheo && (
              <p className="mt-1">Hẹn mũi tiếp theo: {formatDateTime(saved.thoiGianTiemTiepTheo)}</p>
            )}
          </AuthResult>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <FormAlert message={form.formError} />
      <p className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
        <Icon name="alertCircle" className="mt-0.5 size-4 shrink-0" />
        Dùng để ghi nhận mũi tiêm ở nơi khác hoặc nhập hồ sơ cũ; không trừ tồn kho. Mũi tiêm tại trung tâm được ghi
        nhận khi hoàn tất đăng ký tiêm.
      </p>

      <Card title="Thông tin mũi tiêm">
        <div className="space-y-4 p-5">
          <SelectField
            id={form.fieldId("maVacXin")}
            label="Vắc xin đã tiêm"
            required
            icon="vial"
            placeholder="Chọn vắc xin"
            options={vaccines.map((v) => ({ value: String(v.maVacXin), label: `${v.tenVacXin} – ${v.phongTriBenh}` }))}
            value={values.maVacXin}
            onChange={(e) => setField("maVacXin", e.target.value)}
            error={errors.maVacXin}
          />
          <FieldRow>
            <div className="w-full sm:w-60">
              <TextField
                id={form.fieldId("thoiGianTiem")}
                label="Thời gian tiêm"
                required
                type="datetime-local"
                icon="clock"
                fieldWidth="full"
                max={now}
                value={values.thoiGianTiem}
                onChange={(e) => setField("thoiGianTiem", e.target.value)}
                error={errors.thoiGianTiem}
              />
            </div>
            <div className="w-full sm:w-52">
              <TextField
                id={form.fieldId("lieuLuong")}
                label="Liều lượng"
                maxLength={LIMITS.dose}
                placeholder={vaccine?.hamLuong ?? "vd: 0,5 ml – mũi 1"}
                value={values.lieuLuong}
                onChange={(e) => setField("lieuLuong", e.target.value)}
                error={errors.lieuLuong}
                hint="Bỏ trống để lấy hàm lượng của vắc xin"
              />
            </div>
          </FieldRow>
          <TextField
            id={form.fieldId("diaDiem")}
            label="Nơi tiêm"
            icon="mapPin"
            maxLength={LIMITS.place}
            placeholder="vd: Trạm y tế Phường 5"
            value={values.diaDiem}
            onChange={(e) => setField("diaDiem", e.target.value)}
            error={errors.diaDiem}
          />
          <TextAreaField
            id={form.fieldId("phanUngSauTiem")}
            label="Phản ứng sau tiêm"
            rows={3}
            maxChars={LIMITS.longText}
            placeholder="Bỏ trống nếu bình thường, vd: sốt nhẹ 38°C trong 1 ngày"
            value={values.phanUngSauTiem}
            onChange={(e) => setField("phanUngSauTiem", e.target.value)}
            error={errors.phanUngSauTiem}
          />
          <div className="w-full sm:w-60">
            <TextField
              id={form.fieldId("thoiGianTiemTiepTheo")}
              label="Hẹn mũi tiếp theo"
              type="datetime-local"
              icon="calendar"
              fieldWidth="full"
              min={values.thoiGianTiem || undefined}
              value={values.thoiGianTiemTiepTheo}
              onChange={(e) => setField("thoiGianTiemTiepTheo", e.target.value)}
              error={errors.thoiGianTiemTiepTheo}
            />
          </div>
        </div>
      </Card>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href={backHref} className={secondaryButtonClass}>
          <Icon name="chevronRight" className="size-4 rotate-180" />
          Quay lại
        </Link>
        <SubmitButton loading={submitting} loadingText="Đang lưu..." fullWidth={false}>
          Ghi nhận mũi tiêm
        </SubmitButton>
      </div>
    </form>
  );
}
