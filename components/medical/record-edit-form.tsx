"use client";

import Link from "next/link";
import { useState, type SubmitEvent } from "react";
import { AuthResult, primaryActionClass } from "@/components/auth/auth-result";
import { Icon } from "@/components/icon";
import { Card } from "@/components/ui/card";
import {
  compactFieldClass,
  FieldRow,
  FormAlert,
  RadioGroupField,
  secondaryButtonClass,
  SubmitButton,
  TextAreaField,
  TextField,
} from "@/components/ui/form-field";
import { GENDER_LABELS } from "@/lib/format";
import { updateMedicalRecordAction } from "@/lib/api/staff-medical-actions";
import type { GioiTinh, HoSoBenhAnResponse, NguoiDungResponse } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { useTodayIso } from "@/lib/use-today";
import { fieldRules, LIMITS, type Schema } from "@/lib/validation";
import { useMarkSaved, withFreshAfterSave } from "@/components/ui/fresh-after-save";

interface RecordEditValues {
  hoTen: string;
  ngaySinh: string;
  gioiTinh: GioiTinh | "";
  soDienThoai: string;
  nguoiGiamHo: string;
  diaChi: string;
  ngayLap: string;
  ghiChu: string;
}

const schema: Schema<RecordEditValues> = {
  hoTen: fieldRules.fullName(),
  ngaySinh: fieldRules.birthDate(),
  soDienThoai: fieldRules.phone(),
  nguoiGiamHo: fieldRules.guardian(),
  diaChi: fieldRules.address(),
  ngayLap: fieldRules.recordDate(),
  ghiChu: fieldRules.recordNote(),
};

const genderOptions = (Object.keys(GENDER_LABELS) as GioiTinh[]).map((value) => ({
  value,
  label: GENDER_LABELS[value],
}));

const blankToNull = (value: string) => (value.trim() ? value.trim() : null);

function RecordEditFormBody({ record, patient }: { record: HoSoBenhAnResponse; patient: NguoiDungResponse | null }) {
  const backHref = `/medical-records/${record.maHoSo}`;
  const form = useForm<RecordEditValues>({
    initialValues: {
      hoTen: record.tenNguoiDung,
      ngaySinh: record.ngaySinh ?? "",
      gioiTinh: record.gioiTinh ?? "",
      soDienThoai: record.soDienThoai ?? "",
      nguoiGiamHo: record.nguoiGiamHo ?? "",
      diaChi: patient?.diaChi ?? "",
      ngayLap: record.ngayLap,
      ghiChu: record.ghiChu ?? "",
    },
    schema,
  });
  const { values, errors, setField } = form;
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState(false);
  const markSaved = useMarkSaved();
  const today = useTodayIso();
  const yesterday = useTodayIso(-1);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;
    setSubmitting(true);
    const result = await updateMedicalRecordAction(
      record,
      {
        hoTen: values.hoTen.trim(),
        ngaySinh: values.ngaySinh || null,
        gioiTinh: values.gioiTinh || null,
        soDienThoai: blankToNull(values.soDienThoai),
        nguoiGiamHo: blankToNull(values.nguoiGiamHo),
        diaChi: blankToNull(values.diaChi),
      },
      { ngayLap: values.ngayLap, ghiChu: blankToNull(values.ghiChu) },
    );
    setSubmitting(false);
    if (!result.ok) {
      form.setFormError(result.error.message);
      return;
    }
    setSaved(true);
    markSaved();
  }

  if (saved) {
    return (
      <Card title="Đã cập nhật hồ sơ bệnh án">
        <div className="p-6">
          <AuthResult
            icon="checkCircle"
            tone="success"
            title="Cập nhật hồ sơ thành công"
            actions={
              <Link href={backHref} className={primaryActionClass}>
                Về hồ sơ bệnh án
              </Link>
            }
          >
            <p>
              Hồ sơ <strong className="text-slate-900">HS-{record.maHoSo}</strong> của {values.hoTen.trim()} đã được lưu.
            </p>
          </AuthResult>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <FormAlert message={form.formError} />

      <Card title="Thông tin bệnh nhân" description="Cập nhật theo giấy tờ tùy thân hoặc khai báo của người giám hộ.">
        <div className="space-y-4 p-5">
          <TextField
            id={form.fieldId("hoTen")}
            label="Họ và tên"
            required
            icon="user"
            maxLength={LIMITS.fullName}
            value={values.hoTen}
            onChange={(e) => setField("hoTen", e.target.value)}
            error={errors.hoTen}
          />
          <FieldRow>
            <div className={compactFieldClass}>
              <TextField
                id={form.fieldId("ngaySinh")}
                label="Ngày sinh"
                type="date"
                icon="calendar"
                max={yesterday}
                value={values.ngaySinh}
                onChange={(e) => setField("ngaySinh", e.target.value)}
                error={errors.ngaySinh}
              />
            </div>
            <div className={compactFieldClass}>
              <TextField
                id={form.fieldId("soDienThoai")}
                label="Điện thoại"
                type="tel"
                digitsOnly
                icon="phone"
                maxLength={10}
                value={values.soDienThoai}
                onChange={(e) => setField("soDienThoai", e.target.value)}
                error={errors.soDienThoai}
              />
            </div>
            <RadioGroupField
              id={form.fieldId("gioiTinh")}
              label="Giới tính"
              options={genderOptions}
              value={values.gioiTinh}
              onChange={(value) => setField("gioiTinh", value)}
            />
          </FieldRow>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              id={form.fieldId("nguoiGiamHo")}
              label="Người giám hộ"
              icon="shieldPlus"
              maxLength={LIMITS.guardian}
              placeholder="vd: Nguyễn Văn B (cha)"
              value={values.nguoiGiamHo}
              onChange={(e) => setField("nguoiGiamHo", e.target.value)}
              error={errors.nguoiGiamHo}
            />
            <TextField
              id={form.fieldId("diaChi")}
              label="Địa chỉ"
              icon="mapPin"
              maxLength={LIMITS.address}
              value={values.diaChi}
              onChange={(e) => setField("diaChi", e.target.value)}
              error={errors.diaChi}
            />
          </div>
        </div>
      </Card>

      <Card title="Thông tin hồ sơ" description="Ngày lập và ghi chú y khoa (tiền sử, dị ứng, lưu ý khi tiêm).">
        <div className="space-y-4 p-5">
          <div className={compactFieldClass}>
            <TextField
              id={form.fieldId("ngayLap")}
              label="Ngày lập"
              required
              type="date"
              max={today}
              value={values.ngayLap}
              onChange={(e) => setField("ngayLap", e.target.value)}
              error={errors.ngayLap}
            />
          </div>
          <TextAreaField
            id={form.fieldId("ghiChu")}
            label="Ghi chú"
            rows={4}
            maxChars={LIMITS.longText}
            placeholder="vd: Dị ứng nhẹ với đạm sữa bò, theo dõi 30 phút sau tiêm"
            value={values.ghiChu}
            onChange={(e) => setField("ghiChu", e.target.value)}
            error={errors.ghiChu}
          />
        </div>
      </Card>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href={backHref} className={secondaryButtonClass}>
          <Icon name="chevronRight" className="size-4 rotate-180" />
          Quay lại
        </Link>
        <SubmitButton loading={submitting} loadingText="Đang lưu..." fullWidth={false}>
          Lưu hồ sơ
        </SubmitButton>
      </div>
    </form>
  );
}

export const RecordEditForm = withFreshAfterSave(RecordEditFormBody);
