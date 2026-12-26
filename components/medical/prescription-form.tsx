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
  TextField,
} from "@/components/ui/form-field";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { prescribeVaccineAction } from "@/lib/api/staff-medical-actions";
import type { HoSoBenhAnResponse, LichSuTiemKeDonResponse, VacXinResponse } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { useDefaultToday, useNowIsoDateTime } from "@/lib/use-today";
import { fieldRules, LIMITS, type Schema } from "@/lib/validation";
import { useMarkSaved, withFreshAfterSave } from "@/components/ui/fresh-after-save";

interface PrescriptionValues {
  maVacXin: string;
  thoiGianTiemTiepTheo: string;
  lieuLuong: string;
}

const schema: Schema<PrescriptionValues> = {
  maVacXin: fieldRules.vaccine(),
  thoiGianTiemTiepTheo: fieldRules.prescriptionTime(),
  lieuLuong: fieldRules.dose(),
};

const quickOffsets: { label: string; months: number }[] = [
  { label: "Sau 1 tháng", months: 1 },
  { label: "Sau 2 tháng", months: 2 },
  { label: "Sau 6 tháng", months: 6 },
  { label: "Sau 1 năm", months: 12 },
];

function dateTimeAfterMonths(months: number) {
  const date = new Date();
  date.setMonth(date.getMonth() + months);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T08:00`;
}

function PrescriptionFormBody({ record, vaccines }: { record: HoSoBenhAnResponse; vaccines: VacXinResponse[] }) {
  const backHref = `/medical-records/${record.maHoSo}`;
  const form = useForm<PrescriptionValues>({
    initialValues: { maVacXin: "", thoiGianTiemTiepTheo: "", lieuLuong: "" },
    schema,
  });
  const { values, errors, setField } = form;
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState<LichSuTiemKeDonResponse | null>(null);
  const markSaved = useMarkSaved();
  const now = useNowIsoDateTime();
  const vaccine = vaccines.find((v) => String(v.maVacXin) === values.maVacXin);

  const applyDefaultTime = useCallback((value: string) => setField("thoiGianTiemTiepTheo", value), [setField]);
  useDefaultToday(values.thoiGianTiemTiepTheo, applyDefaultTime, "datetime");

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;
    setSubmitting(true);
    const result = await prescribeVaccineAction(record, {
      maVacXin: Number(values.maVacXin),
      thoiGianTiemTiepTheo: `${values.thoiGianTiemTiepTheo}:00`,
      lieuLuong: values.lieuLuong.trim() || null,
    });
    setSubmitting(false);
    if (!result.ok) {
      form.setFormError(result.error.message);
      return;
    }
    setSaved(result.data);
    markSaved();
  }

  if (saved) {
    return (
      <Card title="Đã kê đơn">
        <div className="p-6">
          <AuthResult
            icon="checkCircle"
            tone="success"
            title="Kê đơn thành công"
            actions={
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link href={backHref} className={primaryActionClass}>
                  Về hồ sơ bệnh án
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    form.setValues({ maVacXin: "", thoiGianTiemTiepTheo: "", lieuLuong: "" });
                    setSaved(null);
                  }}
                  className={secondaryButtonClass}
                >
                  Kê thêm vắc xin
                </button>
              </div>
            }
          >
            <p>
              <strong className="text-slate-900">{saved.tenVacXin}</strong>
              {saved.lieuLuong && ` · ${saved.lieuLuong}`}
            </p>
            <p className="mt-1">
              Thời gian tiêm dự kiến: <strong className="text-slate-900">{formatDateTime(saved.thoiGianTiemTiepTheo)}</strong>
            </p>
            <p className="mt-3 text-xs text-slate-500">
              Hệ thống sẽ tự gửi email nhắc lịch cho khách trước ngày tiêm 3 ngày.
            </p>
          </AuthResult>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <FormAlert message={form.formError} />
      <Card title="Đơn vắc xin" description="Vắc xin bệnh nhân cần tiêm và thời gian tiêm dự kiến.">
        <div className="space-y-4 p-5">
          <SelectField
            id={form.fieldId("maVacXin")}
            label="Vắc xin cần tiêm"
            required
            icon="vial"
            placeholder="Chọn vắc xin"
            options={vaccines.map((v) => ({
              value: String(v.maVacXin),
              label: `${v.tenVacXin} – ${v.phongTriBenh}${v.tinhTrang === "HET_HANG" ? " (tạm hết hàng)" : ""}`,
            }))}
            value={values.maVacXin}
            onChange={(e) => setField("maVacXin", e.target.value)}
            error={errors.maVacXin}
            hint={
              vaccine
                ? `Độ tuổi: ${vaccine.doTuoiTiemChung ?? "—"} · Giá ${formatCurrency(vaccine.giaBan)} · Tồn kho ${vaccine.soLuongTon}`
                : undefined
            }
          />
          <div>
            <FieldRow>
              <div className="w-full sm:w-60">
                <TextField
                  id={form.fieldId("thoiGianTiemTiepTheo")}
                  label="Thời gian tiêm"
                  required
                  type="datetime-local"
                  icon="calendar"
                  fieldWidth="full"
                  min={now}
                  value={values.thoiGianTiemTiepTheo}
                  onChange={(e) => setField("thoiGianTiemTiepTheo", e.target.value)}
                  error={errors.thoiGianTiemTiepTheo}
                />
              </div>
              <div className="w-full sm:w-52">
                <TextField
                  id={form.fieldId("lieuLuong")}
                  label="Liều lượng"
                  maxLength={LIMITS.dose}
                  placeholder={vaccine?.hamLuong ?? "vd: 0,5 ml – mũi 2"}
                  value={values.lieuLuong}
                  onChange={(e) => setField("lieuLuong", e.target.value)}
                  error={errors.lieuLuong}
                />
              </div>
            </FieldRow>
            <div className="mt-3 flex flex-wrap gap-2">
              {quickOffsets.map((o) => (
                <button
                  key={o.months}
                  type="button"
                  onClick={() => setField("thoiGianTiemTiepTheo", dateTimeAfterMonths(o.months))}
                  className="rounded-full border border-slate-300 px-3 py-1 text-xs font-medium text-slate-600 transition hover:border-teal-600 hover:text-teal-800"
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href={backHref} className={secondaryButtonClass}>
          <Icon name="chevronRight" className="size-4 rotate-180" />
          Hủy
        </Link>
        <SubmitButton loading={submitting} loadingText="Đang kê đơn..." fullWidth={false}>
          Kê đơn
        </SubmitButton>
      </div>
    </form>
  );
}

export const PrescriptionForm = withFreshAfterSave(PrescriptionFormBody);
