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
  secondaryButtonClass,
  SubmitButton,
  TextField,
} from "@/components/ui/form-field";
import { formatCurrency } from "@/lib/format";
import type { VacXinResponse } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import type { Schema } from "@/lib/validation";
import { saveVaccineAction } from "@/lib/api/staff-inventory-actions";
import { VACCINE_LIMITS, VACCINE_MESSAGES, vaccineRules } from "@/lib/vaccines";
import { useMarkSaved, withFreshAfterSave } from "@/components/ui/fresh-after-save";

interface VaccineValues {
  tenVacXin: string;
  loaiVacXin: string;
  phongTriBenh: string;
  soGiayPhep: string;
  nuocSanXuat: string;
  hamLuong: string;
  dieuKienBaoQuan: string;
  doTuoiTiemChung: string;
  giaBan: string;
  donViTinh: string;
}

const schema: Schema<VaccineValues> = {
  tenVacXin: vaccineRules.name(),
  loaiVacXin: vaccineRules.type(),
  phongTriBenh: vaccineRules.disease(),
  soGiayPhep: vaccineRules.license(),
  nuocSanXuat: vaccineRules.country(),
  hamLuong: vaccineRules.strength(),
  dieuKienBaoQuan: vaccineRules.storage(),
  doTuoiTiemChung: vaccineRules.age(),
  giaBan: vaccineRules.price(),
  donViTinh: vaccineRules.unit(),
};

const blankToNull = (value: string) => (value.trim() ? value.trim() : null);

const LIST_HREF = "/dashboard/vaccines";

interface VaccineFormProps {
  vaccine: VacXinResponse | null;
  /** Whether the signed-in staff may import stock (ADMIN, NV_KHO): offers "Nhập lô đầu tiên" after adding. */
  canImportStock?: boolean;
}

function VaccineFormBody({ vaccine, canImportStock = false }: VaccineFormProps) {
  const isEdit = vaccine !== null;
  const form = useForm<VaccineValues>({
    initialValues: {
      tenVacXin: vaccine?.tenVacXin ?? "",
      loaiVacXin: vaccine?.loaiVacXin ?? "",
      phongTriBenh: vaccine?.phongTriBenh ?? "",
      soGiayPhep: vaccine?.soGiayPhep ?? "",
      nuocSanXuat: vaccine?.nuocSanXuat ?? "",
      hamLuong: vaccine?.hamLuong ?? "",
      dieuKienBaoQuan: vaccine?.dieuKienBaoQuan ?? "",
      doTuoiTiemChung: vaccine?.doTuoiTiemChung ?? "",
      giaBan: vaccine?.giaBan != null ? String(vaccine.giaBan) : "",
      donViTinh: vaccine?.donViTinh ?? "",
    },
    schema,
  });
  const { values, errors, setField } = form;
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState<VacXinResponse | null>(null);
  const markSaved = useMarkSaved();

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;
    setSubmitting(true);
    const result = await saveVaccineAction(
      {
        tenVacXin: values.tenVacXin.trim(),
        loaiVacXin: blankToNull(values.loaiVacXin),
        phongTriBenh: blankToNull(values.phongTriBenh),
        soGiayPhep: blankToNull(values.soGiayPhep),
        nuocSanXuat: blankToNull(values.nuocSanXuat),
        hamLuong: blankToNull(values.hamLuong),
        dieuKienBaoQuan: blankToNull(values.dieuKienBaoQuan),
        doTuoiTiemChung: blankToNull(values.doTuoiTiemChung),
        giaBan: Number(values.giaBan),
        donViTinh: blankToNull(values.donViTinh),
      },
      vaccine,
    );
    setSubmitting(false);
    if (result.ok) {
      setSaved(result.data);
      markSaved();
      return;
    }
    if (result.error.message === VACCINE_MESSAGES.duplicateLicense) form.setFieldError("soGiayPhep", result.error.message);
    else form.setFormError(result.error.message);
  }

  if (saved) {
    return (
      <Card title={isEdit ? "Đã cập nhật vắc xin" : "Đã thêm vắc xin"}>
        <div className="p-6">
          <AuthResult
            icon="checkCircle"
            tone="success"
            title={isEdit ? "Cập nhật thành công" : "Thêm vắc xin thành công"}
            actions={
              !isEdit && canImportStock ? (
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Link href={`/inventory?tab=import&maVacXin=${saved.maVacXin}`} className={primaryActionClass}>
                    Nhập lô đầu tiên
                  </Link>
                  <Link href={LIST_HREF} className={secondaryButtonClass}>
                    Về danh mục vắc xin
                  </Link>
                </div>
              ) : (
                <Link href={LIST_HREF} className={primaryActionClass}>
                  Về danh mục vắc xin
                </Link>
              )
            }
          >
            <p>
              <strong className="text-slate-900">{saved.tenVacXin}</strong> · {formatCurrency(saved.giaBan)}
              {saved.donViTinh && `/${saved.donViTinh}`}
            </p>
            {!isEdit && (
              <p className="mt-1">
                Tồn kho hiện là 0. Số lượng được cộng khi nhập lô (số lô, hạn dùng, số lượng, đơn giá) tại mục Kho &amp;
                lô vắc xin{canImportStock ? "." : ", do nhân viên kho thực hiện."}
              </p>
            )}
          </AuthResult>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <FormAlert message={form.formError} />

      <Card title="Thông tin chung">
        <div className="space-y-4 p-5">
          <TextField
            id={form.fieldId("tenVacXin")}
            label="Tên vắc xin"
            required
            icon="vial"
            maxLength={VACCINE_LIMITS.name}
            placeholder="vd: Vaxigrip Tetra"
            value={values.tenVacXin}
            onChange={(e) => setField("tenVacXin", e.target.value)}
            error={errors.tenVacXin}
          />
          <FieldRow>
            <div className="w-full sm:min-w-64 sm:flex-1">
              <TextField
                id={form.fieldId("loaiVacXin")}
                label="Loại vắc xin"
                maxLength={VACCINE_LIMITS.type}
                placeholder="vd: Vắc xin bất hoạt"
                value={values.loaiVacXin}
                onChange={(e) => setField("loaiVacXin", e.target.value)}
                error={errors.loaiVacXin}
              />
            </div>
            <div className="w-full sm:w-60">
              <TextField
                id={form.fieldId("nuocSanXuat")}
                label="Nước sản xuất"
                fieldWidth="full"
                maxLength={VACCINE_LIMITS.country}
                placeholder="vd: Pháp"
                value={values.nuocSanXuat}
                onChange={(e) => setField("nuocSanXuat", e.target.value)}
                error={errors.nuocSanXuat}
              />
            </div>
          </FieldRow>
          <TextField
            id={form.fieldId("phongTriBenh")}
            label="Phòng trị bệnh"
            icon="shieldPlus"
            maxLength={VACCINE_LIMITS.disease}
            placeholder="vd: Cúm mùa"
            value={values.phongTriBenh}
            onChange={(e) => setField("phongTriBenh", e.target.value)}
            error={errors.phongTriBenh}
          />
          <FieldRow>
            <div className="w-full sm:min-w-64 sm:flex-1">
              <TextField
                id={form.fieldId("doTuoiTiemChung")}
                label="Độ tuổi tiêm chủng"
                maxLength={VACCINE_LIMITS.age}
                placeholder="vd: Từ 6 tháng tuổi"
                value={values.doTuoiTiemChung}
                onChange={(e) => setField("doTuoiTiemChung", e.target.value)}
                error={errors.doTuoiTiemChung}
              />
            </div>
            <div className="w-full sm:w-60">
              <TextField
                id={form.fieldId("soGiayPhep")}
                label="Số giấy phép"
                fieldWidth="full"
                maxLength={VACCINE_LIMITS.license}
                placeholder="vd: QLVX-1048-17"
                value={values.soGiayPhep}
                onChange={(e) => setField("soGiayPhep", e.target.value)}
                error={errors.soGiayPhep}
              />
            </div>
          </FieldRow>
        </div>
      </Card>

      <Card title="Liều dùng, bảo quản & giá bán">
        <div className="space-y-4 p-5">
          <FieldRow>
            <div className="w-full sm:w-60">
              <TextField
                id={form.fieldId("hamLuong")}
                label="Hàm lượng"
                fieldWidth="full"
                maxLength={VACCINE_LIMITS.strength}
                placeholder="vd: 0,5 ml"
                value={values.hamLuong}
                onChange={(e) => setField("hamLuong", e.target.value)}
                error={errors.hamLuong}
              />
            </div>
            <div className="w-full sm:min-w-64 sm:flex-1">
              <TextField
                id={form.fieldId("dieuKienBaoQuan")}
                label="Điều kiện bảo quản"
                maxLength={VACCINE_LIMITS.storage}
                placeholder="vd: 2 – 8°C, tránh ánh sáng"
                value={values.dieuKienBaoQuan}
                onChange={(e) => setField("dieuKienBaoQuan", e.target.value)}
                error={errors.dieuKienBaoQuan}
              />
            </div>
          </FieldRow>
          <FieldRow>
            <div className="w-full sm:w-60">
              <TextField
                id={form.fieldId("giaBan")}
                label="Giá bán (₫)"
                required
                digitsOnly
                fieldWidth="full"
                maxLength={VACCINE_LIMITS.price}
                placeholder="vd: 356000"
                value={values.giaBan}
                onChange={(e) => setField("giaBan", e.target.value)}
                error={errors.giaBan}
                hint={values.giaBan ? formatCurrency(Number(values.giaBan)) : undefined}
              />
            </div>
            <div className={compactFieldClass}>
              <TextField
                id={form.fieldId("donViTinh")}
                label="Đơn vị tính"
                maxLength={VACCINE_LIMITS.unit}
                placeholder="vd: liều"
                value={values.donViTinh}
                onChange={(e) => setField("donViTinh", e.target.value)}
                error={errors.donViTinh}
              />
            </div>
          </FieldRow>
        </div>
      </Card>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href={LIST_HREF} className={secondaryButtonClass}>
          <Icon name="chevronRight" className="size-4 rotate-180" />
          Quay lại
        </Link>
        <SubmitButton loading={submitting} loadingText="Đang lưu..." fullWidth={false}>
          {isEdit ? "Lưu thay đổi" : "Thêm vắc xin"}
        </SubmitButton>
      </div>
    </form>
  );
}

export const VaccineForm = withFreshAfterSave(VaccineFormBody);
