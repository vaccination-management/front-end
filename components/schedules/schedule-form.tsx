"use client";

import Link from "next/link";
import { useCallback, useState, type SubmitEvent } from "react";
import { AuthResult, primaryActionClass } from "@/components/auth/auth-result";
import { Icon } from "@/components/icon";
import { Card } from "@/components/ui/card";
import {
  compactFieldClass,
  FieldRow,
  FormAlert,
  secondaryButtonClass,
  SelectField,
  SubmitButton,
  TextAreaField,
  TextField,
} from "@/components/ui/form-field";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { saveScheduleAction } from "@/lib/api/staff-schedules-actions";
import type { LichTiemChungRequest, LichTiemChungResponse, NhanVienPhuTrachResponse, VacXinResponse } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { useDefaultToday, useNowIsoDateTime } from "@/lib/use-today";
import { fieldRules, LIMITS, rules, type Schema } from "@/lib/validation";
import { useMarkSaved, withFreshAfterSave } from "@/components/ui/fresh-after-save";

interface ScheduleFormValues {
  maVacXin: string;
  maNhanVien: string;
  thoiGianTiem: string;
  diaDiem: string;
  soLuongDuKien: string;
  doTuoiKhuyenNghi: string;
  ghiChu: string;
}

function toFormValues(schedule: LichTiemChungResponse | null): ScheduleFormValues {
  return {
    maVacXin: schedule ? String(schedule.maVacXin) : "",
    maNhanVien: schedule?.maNhanVien ? String(schedule.maNhanVien) : "",
    thoiGianTiem: schedule ? schedule.thoiGianTiem.slice(0, 16) : "",
    diaDiem: schedule?.diaDiem ?? "",
    soLuongDuKien: schedule?.soLuongDuKien ? String(schedule.soLuongDuKien) : "",
    doTuoiKhuyenNghi: schedule?.doTuoiKhuyenNghi ?? "",
    ghiChu: schedule?.ghiChu ?? "",
  };
}

function toRequest(values: ScheduleFormValues): LichTiemChungRequest {
  const blankToNull = (value: string) => (value.trim() ? value.trim() : null);
  return {
    maVacXin: Number(values.maVacXin),
    maNhanVien: values.maNhanVien ? Number(values.maNhanVien) : null,
    thoiGianTiem: `${values.thoiGianTiem}:00`,
    diaDiem: values.diaDiem.trim(),
    soLuongDuKien: Number(values.soLuongDuKien),
    doTuoiKhuyenNghi: blankToNull(values.doTuoiKhuyenNghi),
    ghiChu: blankToNull(values.ghiChu),
  };
}

const serverErrorFields: [string, keyof ScheduleFormValues][] = [
  ["Thời gian tiêm", "thoiGianTiem"],
  ["Đã có lịch tiêm vắc xin này", "thoiGianTiem"],
  ["Nhân viên phụ trách", "maNhanVien"],
  ["Số lượng dự kiến", "soLuongDuKien"],
  ["không thể đổi vắc xin", "maVacXin"],
];

interface ScheduleFormProps {
  schedule: LichTiemChungResponse | null;
  vaccines: VacXinResponse[];
  medicalStaff: NhanVienPhuTrachResponse[];
}

function ScheduleFormBody({ schedule, vaccines, medicalStaff }: ScheduleFormProps) {
  const isEdit = schedule !== null;
  const backHref = schedule ? `/schedules/${schedule.maLichTiem}` : "/schedules";
  const registered = schedule?.soChoDaDangKy ?? 0;
  const schema: Schema<ScheduleFormValues> = {
    maVacXin: fieldRules.vaccine(),
    thoiGianTiem: fieldRules.scheduleTime(),
    diaDiem: fieldRules.place(),
    soLuongDuKien: [
      ...fieldRules.plannedQuantity<ScheduleFormValues>(),
      rules.minNumber<ScheduleFormValues>(
        () => (registered > 0 ? registered : null),
        (min) => `Số lượng dự kiến không được nhỏ hơn số chỗ đã đăng ký (${min})`,
      ),
    ],
    doTuoiKhuyenNghi: fieldRules.recommendedAge(),
    ghiChu: fieldRules.note(),
  };
  const form = useForm<ScheduleFormValues>({ initialValues: toFormValues(schedule), schema });
  const { values, errors, setField } = form;
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState<LichTiemChungResponse | null>(null);
  const markSaved = useMarkSaved();
  const now = useNowIsoDateTime();

  const applyDefaultTime = useCallback((value: string) => setField("thoiGianTiem", value), [setField]);
  useDefaultToday(isEdit ? "keep" : values.thoiGianTiem, applyDefaultTime, "datetime");

  const vaccine = vaccines.find((v) => String(v.maVacXin) === values.maVacXin);

  function selectVaccine(value: string) {
    setField("maVacXin", value);
    const chosen = vaccines.find((v) => String(v.maVacXin) === value);
    if (chosen?.doTuoiTiemChung && !values.doTuoiKhuyenNghi.trim()) {
      setField("doTuoiKhuyenNghi", chosen.doTuoiTiemChung);
    }
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;
    setSubmitting(true);
    const result = await saveScheduleAction(toRequest(values), schedule);
    setSubmitting(false);
    if (result.ok) {
      setSaved(result.data);
      markSaved();
      return;
    }
    const field = serverErrorFields.find(([text]) => result.error.message.includes(text))?.[1];
    if (field) form.setFieldError(field, result.error.message);
    else form.setFormError(result.error.message);
  }

  if (saved) {
    return (
      <Card title={isEdit ? "Đã cập nhật lịch tiêm" : "Đã tạo lịch tiêm"}>
        <div className="p-6">
          <AuthResult
            icon="checkCircle"
            tone="success"
            title={isEdit ? "Cập nhật lịch tiêm thành công" : "Tạo lịch tiêm thành công"}
            actions={
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link href="/schedules" className={primaryActionClass}>
                  Về danh sách lịch tiêm
                </Link>
                <Link href={`/schedules/${saved.maLichTiem}`} className={secondaryButtonClass}>
                  Xem chi tiết
                </Link>
              </div>
            }
          >
            <p>
              <strong className="text-slate-900">{saved.tenVacXin}</strong> · {formatDateTime(saved.thoiGianTiem)}
            </p>
            <p className="mt-1">
              {saved.diaDiem} · {saved.soLuongDuKien} chỗ
            </p>
          </AuthResult>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <FormAlert message={form.formError} />

      <Card title="Thông tin buổi tiêm" description="Vắc xin, thời gian và địa điểm tổ chức tiêm.">
        <div className="space-y-4 p-5">
          <SelectField
            id={form.fieldId("maVacXin")}
            label="Vắc xin"
            required
            icon="vial"
            placeholder="Chọn vắc xin"
            options={vaccines.map((v) => ({
              value: String(v.maVacXin),
              label: `${v.tenVacXin} – ${v.phongTriBenh}${v.tinhTrang === "HET_HANG" ? " (tạm hết hàng)" : ""}`,
            }))}
            value={values.maVacXin}
            onChange={(e) => selectVaccine(e.target.value)}
            disabled={registered > 0}
            error={errors.maVacXin}
            hint={
              registered > 0
                ? "Lịch tiêm đã có người đăng ký, không thể đổi vắc xin."
                : vaccine
                  ? `Giá bán ${formatCurrency(vaccine.giaBan)} · Tồn kho ${vaccine.soLuongTon} ${vaccine.donViTinh?.toLowerCase() ?? ""}`
                  : undefined
            }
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
                min={now}
                value={values.thoiGianTiem}
                onChange={(e) => setField("thoiGianTiem", e.target.value)}
                error={errors.thoiGianTiem}
              />
            </div>
            <div className={compactFieldClass}>
              <TextField
                id={form.fieldId("soLuongDuKien")}
                label="Số lượng dự kiến"
                required
                digitsOnly
                icon="users"
                maxLength={5}
                placeholder="vd: 50"
                value={values.soLuongDuKien}
                onChange={(e) => setField("soLuongDuKien", e.target.value)}
                error={errors.soLuongDuKien}
                hint={registered > 0 ? `Đã có ${registered} chỗ được đăng ký` : undefined}
              />
            </div>
          </FieldRow>
          <TextField
            id={form.fieldId("diaDiem")}
            label="Địa điểm"
            required
            icon="mapPin"
            placeholder="vd: Phòng tiêm số 1 – Tầng 2"
            maxLength={LIMITS.place}
            value={values.diaDiem}
            onChange={(e) => setField("diaDiem", e.target.value)}
            error={errors.diaDiem}
          />
        </div>
      </Card>

      <Card title="Phụ trách & ghi chú" description="Bác sĩ/điều dưỡng phụ trách phải là nhân viên y tế.">
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <SelectField
            id={form.fieldId("maNhanVien")}
            label="Nhân viên phụ trách"
            icon="stethoscope"
            placeholder="Chưa phân công"
            options={medicalStaff.map((s) => ({ value: String(s.maNhanVien), label: s.hoTen }))}
            value={values.maNhanVien}
            onChange={(e) => setField("maNhanVien", e.target.value)}
            error={errors.maNhanVien}
          />
          <TextField
            id={form.fieldId("doTuoiKhuyenNghi")}
            label="Độ tuổi khuyến nghị"
            icon="users"
            placeholder="vd: Từ 6 tháng tuổi"
            maxLength={LIMITS.recommendedAge}
            value={values.doTuoiKhuyenNghi}
            onChange={(e) => setField("doTuoiKhuyenNghi", e.target.value)}
            error={errors.doTuoiKhuyenNghi}
          />
          <div className="sm:col-span-2">
            <TextAreaField
              id={form.fieldId("ghiChu")}
              label="Ghi chú"
              rows={3}
              maxChars={LIMITS.note}
              placeholder="Lưu ý cho khách hàng, vd: mang theo sổ tiêm chủng"
              value={values.ghiChu}
              onChange={(e) => setField("ghiChu", e.target.value)}
              error={errors.ghiChu}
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
          {isEdit ? "Lưu thay đổi" : "Tạo lịch tiêm"}
        </SubmitButton>
      </div>
    </form>
  );
}

export const ScheduleForm = withFreshAfterSave(ScheduleFormBody);
