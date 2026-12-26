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
import { saveEpidemicAction } from "@/lib/api/staff-care-actions";
import { EPIDEMIC_LIMITS, epidemicRules } from "@/lib/epidemics";
import { formatDate } from "@/lib/format";
import type { ThongTinDichBenhResponse, VacXinResponse } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { useDefaultToday, useTodayIso } from "@/lib/use-today";
import type { Schema } from "@/lib/validation";
import { useMarkSaved, withFreshAfterSave } from "@/components/ui/fresh-after-save";

interface EpidemicValues {
  loaiBenhDich: string;
  diaChi: string;
  thoiDiemKhaoSat: string;
  soNguoiBiNhiem: string;
  maVacXinPhong: string;
  duongLayNhiem: string;
  tacHaiSucKhoe: string;
  ghiChu: string;
}

const schema: Schema<EpidemicValues> = {
  loaiBenhDich: epidemicRules.disease(),
  diaChi: epidemicRules.area(),
  thoiDiemKhaoSat: epidemicRules.surveyDate(),
  soNguoiBiNhiem: epidemicRules.infected(),
  duongLayNhiem: epidemicRules.route(),
  tacHaiSucKhoe: epidemicRules.harm(),
  ghiChu: epidemicRules.note(),
};

const blankToNull = (value: string) => (value.trim() ? value.trim() : null);

interface EpidemicFormProps {
  epidemic: ThongTinDichBenhResponse | null;
  vaccines: VacXinResponse[];
}

function EpidemicFormBody({ epidemic, vaccines }: EpidemicFormProps) {
  const isEdit = epidemic !== null;
  const backHref = epidemic ? `/epidemics/${epidemic.maDichBenh}` : "/epidemics";
  const form = useForm<EpidemicValues>({
    initialValues: {
      loaiBenhDich: epidemic?.loaiBenhDich ?? "",
      diaChi: epidemic?.diaChi ?? "",
      thoiDiemKhaoSat: epidemic?.thoiDiemKhaoSat ?? "",
      soNguoiBiNhiem: epidemic?.soNguoiBiNhiem != null ? String(epidemic.soNguoiBiNhiem) : "",
      maVacXinPhong: epidemic?.maVacXinPhong != null ? String(epidemic.maVacXinPhong) : "",
      duongLayNhiem: epidemic?.duongLayNhiem ?? "",
      tacHaiSucKhoe: epidemic?.tacHaiSucKhoe ?? "",
      ghiChu: epidemic?.ghiChu ?? "",
    },
    schema,
  });
  const { values, errors, setField } = form;
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState<ThongTinDichBenhResponse | null>(null);
  const markSaved = useMarkSaved();
  const today = useTodayIso();
  const applyToday = useCallback((value: string) => setField("thoiDiemKhaoSat", value), [setField]);
  useDefaultToday(values.thoiDiemKhaoSat, applyToday);

  const vaccineOptions = vaccines.map((v) => ({
    value: String(v.maVacXin),
    label: `${v.tenVacXin}${v.phongTriBenh ? ` – ${v.phongTriBenh}` : ""}`,
  }));
  const deletedVaccine =
    epidemic?.maVacXinPhong != null && !vaccines.some((v) => v.maVacXin === epidemic.maVacXinPhong)
      ? { value: String(epidemic.maVacXinPhong), label: `${epidemic.tenVacXinPhong ?? "Vắc xin"} (đã ngừng)` }
      : null;

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;
    setSubmitting(true);
    const result = await saveEpidemicAction(
      {
        loaiBenhDich: values.loaiBenhDich.trim(),
        diaChi: values.diaChi.trim(),
        thoiDiemKhaoSat: values.thoiDiemKhaoSat,
        soNguoiBiNhiem: values.soNguoiBiNhiem.trim() ? Number(values.soNguoiBiNhiem) : null,
        maVacXinPhong: values.maVacXinPhong ? Number(values.maVacXinPhong) : null,
        duongLayNhiem: blankToNull(values.duongLayNhiem),
        tacHaiSucKhoe: blankToNull(values.tacHaiSucKhoe),
        ghiChu: blankToNull(values.ghiChu),
      },
      epidemic,
    );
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
      <Card title={isEdit ? "Đã cập nhật thông tin dịch bệnh" : "Đã thêm thông tin dịch bệnh"}>
        <div className="p-6">
          <AuthResult
            icon="checkCircle"
            tone="success"
            title={isEdit ? "Cập nhật thành công" : "Thêm thông tin thành công"}
            actions={
              <Link href={isEdit ? backHref : "/epidemics"} className={primaryActionClass}>
                {isEdit ? "Về chi tiết dịch bệnh" : "Về danh sách dịch bệnh"}
              </Link>
            }
          >
            <p>
              <strong className="text-slate-900">{saved.loaiBenhDich}</strong> · {saved.diaChi} · khảo sát ngày{" "}
              {formatDate(saved.thoiDiemKhaoSat)}
            </p>
            <p className="mt-1">Thông tin được hiển thị ở mục Dịch bệnh trên trang chủ.</p>
          </AuthResult>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <FormAlert message={form.formError} />
      <Card title="Thông tin khảo sát" description="Loại bệnh, khu vực và số ca ghi nhận tại thời điểm khảo sát.">
        <div className="space-y-4 p-5">
          <TextField
            id={form.fieldId("loaiBenhDich")}
            label="Loại bệnh dịch"
            required
            icon="virus"
            maxLength={EPIDEMIC_LIMITS.disease}
            placeholder="vd: Sốt xuất huyết"
            value={values.loaiBenhDich}
            onChange={(e) => setField("loaiBenhDich", e.target.value)}
            error={errors.loaiBenhDich}
          />
          <TextField
            id={form.fieldId("diaChi")}
            label="Khu vực"
            required
            icon="mapPin"
            maxLength={EPIDEMIC_LIMITS.area}
            placeholder="vd: TP.HCM – Quận 8"
            value={values.diaChi}
            onChange={(e) => setField("diaChi", e.target.value)}
            error={errors.diaChi}
            hint="Tỉnh/thành – quận/huyện, dùng để lọc theo khu vực"
          />
          <FieldRow>
            <div className={compactFieldClass}>
              <TextField
                id={form.fieldId("thoiDiemKhaoSat")}
                label="Ngày khảo sát"
                required
                type="date"
                fieldWidth="full"
                max={today}
                value={values.thoiDiemKhaoSat}
                onChange={(e) => setField("thoiDiemKhaoSat", e.target.value)}
                error={errors.thoiDiemKhaoSat}
              />
            </div>
            <div className={compactFieldClass}>
              <TextField
                id={form.fieldId("soNguoiBiNhiem")}
                label="Số người bị nhiễm"
                digitsOnly
                fieldWidth="full"
                maxLength={9}
                placeholder="0"
                value={values.soNguoiBiNhiem}
                onChange={(e) => setField("soNguoiBiNhiem", e.target.value)}
                error={errors.soNguoiBiNhiem}
                hint="Bỏ trống nếu chưa có số liệu"
              />
            </div>
            <div className="w-full sm:min-w-72 sm:flex-1">
              <SelectField
                id={form.fieldId("maVacXinPhong")}
                label="Vắc xin phòng tại trung tâm"
                icon="vial"
                placeholder="Chưa có vắc xin phòng"
                options={deletedVaccine ? [deletedVaccine, ...vaccineOptions] : vaccineOptions}
                value={values.maVacXinPhong}
                onChange={(e) => setField("maVacXinPhong", e.target.value)}
              />
            </div>
          </FieldRow>
          <TextField
            id={form.fieldId("duongLayNhiem")}
            label="Đường lây nhiễm"
            icon="activity"
            maxLength={EPIDEMIC_LIMITS.route}
            placeholder="vd: Muỗi vằn truyền bệnh"
            value={values.duongLayNhiem}
            onChange={(e) => setField("duongLayNhiem", e.target.value)}
            error={errors.duongLayNhiem}
          />
        </div>
      </Card>
      <Card title="Mô tả thêm">
        <div className="space-y-4 p-5">
          <TextAreaField
            id={form.fieldId("tacHaiSucKhoe")}
            label="Tác hại sức khỏe"
            rows={3}
            maxChars={EPIDEMIC_LIMITS.harm}
            maxLength={EPIDEMIC_LIMITS.harm}
            placeholder="Triệu chứng, biến chứng thường gặp"
            value={values.tacHaiSucKhoe}
            onChange={(e) => setField("tacHaiSucKhoe", e.target.value)}
            error={errors.tacHaiSucKhoe}
          />
          <TextAreaField
            id={form.fieldId("ghiChu")}
            label="Ghi chú"
            rows={3}
            maxChars={EPIDEMIC_LIMITS.note}
            maxLength={EPIDEMIC_LIMITS.note}
            placeholder="Nguồn số liệu, khuyến cáo cho khách hàng"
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
          {isEdit ? "Lưu thay đổi" : "Thêm thông tin dịch bệnh"}
        </SubmitButton>
      </div>
    </form>
  );
}

export const EpidemicForm = withFreshAfterSave(EpidemicFormBody);
