"use client";

import Link from "next/link";
import { useCallback, useMemo, useState, type SubmitEvent } from "react";
import { AuthResult, primaryActionClass } from "@/components/auth/auth-result";
import { Icon } from "@/components/icon";
import { Card } from "@/components/ui/card";
import {
  compactFieldClass,
  FormAlert,
  secondaryButtonClass,
  SelectField,
  SubmitButton,
  TextAreaField,
  TextField,
} from "@/components/ui/form-field";
import { formatAge, formatDate, GENDER_LABELS } from "@/lib/format";
import { createMedicalRecordAction } from "@/lib/api/staff-medical-actions";
import type { HoSoBenhAnResponse, NguoiDungResponse } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { useDefaultToday, useTodayIso } from "@/lib/use-today";
import { fieldRules, LIMITS, type Schema } from "@/lib/validation";
import { useMarkSaved, withFreshAfterSave } from "@/components/ui/fresh-after-save";

interface RecordCreateValues {
  maNguoiDung: string;
  ngayLap: string;
  ghiChu: string;
}

const schema: Schema<RecordCreateValues> = {
  maNguoiDung: fieldRules.customer(),
  ngayLap: fieldRules.recordDate(),
  ghiChu: fieldRules.recordNote(),
};

interface RecordCreateFormProps {
  customers: NguoiDungResponse[];
  records: HoSoBenhAnResponse[];
}

function RecordCreateFormBody({ customers, records }: RecordCreateFormProps) {
  const form = useForm<RecordCreateValues>({ initialValues: { maNguoiDung: "", ngayLap: "", ghiChu: "" }, schema });
  const { values, errors, setField } = form;
  const [keyword, setKeyword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<HoSoBenhAnResponse | null>(null);
  const markSaved = useMarkSaved();
  const today = useTodayIso();
  const applyToday = useCallback((value: string) => setField("ngayLap", value), [setField]);
  useDefaultToday(values.ngayLap, applyToday);

  const recordByCustomer = useMemo(() => new Map(records.map((r) => [r.maNguoiDung, r])), [records]);
  const options = useMemo(() => {
    const k = keyword.trim().toLowerCase();
    return customers
      .filter(
        (c) =>
          !k ||
          String(c.maNguoiDung) === k ||
          [c.hoTen, c.soDienThoai, c.email, c.nguoiGiamHo].some((v) => v?.toLowerCase().includes(k)),
      )
      .sort((a, b) => Number(recordByCustomer.has(a.maNguoiDung)) - Number(recordByCustomer.has(b.maNguoiDung)))
      .map((c) => {
        const existing = recordByCustomer.get(c.maNguoiDung);
        return {
          value: String(c.maNguoiDung),
          label: `KH-${c.maNguoiDung} · ${c.hoTen}${c.soDienThoai ? ` · ${c.soDienThoai}` : ""}${
            existing ? ` (đã có hồ sơ HS-${existing.maHoSo})` : ""
          }`,
          disabled: !!existing,
        };
      });
  }, [customers, keyword, recordByCustomer]);
  const selected = customers.find((c) => String(c.maNguoiDung) === values.maNguoiDung);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;
    setSubmitting(true);
    const result = await createMedicalRecordAction({
      maNguoiDung: Number(values.maNguoiDung),
      ngayLap: values.ngayLap || null,
      ghiChu: values.ghiChu.trim() ? values.ghiChu.trim() : null,
    });
    setSubmitting(false);
    if (result.ok) {
      setCreated(result.data);
      markSaved();
      return;
    }
    if (result.error.status === 409 || result.error.status === 404)
      form.setFieldError("maNguoiDung", result.error.message);
    else form.setFormError(result.error.message);
  }

  if (created) {
    return (
      <Card title="Đã lập hồ sơ bệnh án">
        <div className="p-6">
          <AuthResult
            icon="checkCircle"
            tone="success"
            title="Lập hồ sơ thành công"
            actions={
              <Link href="/medical-records" className={primaryActionClass}>
                Về danh sách hồ sơ
              </Link>
            }
          >
            <p>
              Hồ sơ <strong className="text-slate-900">HS-{created.maHoSo}</strong> của{" "}
              <strong className="text-slate-900">{created.tenNguoiDung}</strong> lập ngày {formatDate(created.ngayLap)}.
            </p>
            <p className="mt-1">Có thể ghi nhận mũi tiêm cũ hoặc kê đơn vắc xin từ trang hồ sơ.</p>
          </AuthResult>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <FormAlert message={form.formError} />

      <Card title="Khách hàng" description="Mỗi khách hàng chỉ có một hồ sơ bệnh án.">
        <div className="space-y-4 p-5">
          <TextField
            id="ho-so-moi-tim"
            label="Tìm khách hàng"
            icon="search"
            placeholder="Mã khách hàng, họ tên, số điện thoại, email, người giám hộ"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <SelectField
            id={form.fieldId("maNguoiDung")}
            label="Khách hàng"
            required
            icon="user"
            placeholder={options.length ? "Chọn khách hàng" : "Không có khách hàng phù hợp"}
            options={options}
            value={values.maNguoiDung}
            onChange={(e) => setField("maNguoiDung", e.target.value)}
            error={errors.maNguoiDung}
            hint="Khách chưa có trong hệ thống cần được tạo ở mục Khách hàng trước."
          />
          {selected && (
            <div className="grid gap-x-6 gap-y-2 rounded-xl border border-teal-100 bg-teal-50/60 px-4 py-3 text-sm sm:grid-cols-2">
              <p>
                <span className="text-slate-500">Giới tính: </span>
                <span className="font-medium text-slate-900">
                  {selected.gioiTinh ? GENDER_LABELS[selected.gioiTinh] : "—"}
                </span>
              </p>
              <p>
                <span className="text-slate-500">Ngày sinh: </span>
                <span className="font-medium tabular-nums text-slate-900">
                  {formatDate(selected.ngaySinh)}
                  {selected.ngaySinh && ` (${formatAge(selected.ngaySinh, today)})`}
                </span>
              </p>
              <p>
                <span className="text-slate-500">Người giám hộ: </span>
                <span className="font-medium text-slate-900">{selected.nguoiGiamHo ?? "—"}</span>
              </p>
              <p>
                <span className="text-slate-500">Địa chỉ: </span>
                <span className="font-medium text-slate-900">{selected.diaChi ?? "—"}</span>
              </p>
            </div>
          )}
        </div>
      </Card>

      <Card title="Thông tin hồ sơ">
        <div className="space-y-4 p-5">
          <div className={compactFieldClass}>
            <TextField
              id={form.fieldId("ngayLap")}
              label="Ngày lập"
              required
              type="date"
              fieldWidth="full"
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
            placeholder="Tiền sử dị ứng, bệnh nền, lưu ý khi tiêm..."
            value={values.ghiChu}
            onChange={(e) => setField("ghiChu", e.target.value)}
            error={errors.ghiChu}
          />
        </div>
      </Card>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href="/medical-records" className={secondaryButtonClass}>
          <Icon name="chevronRight" className="size-4 rotate-180" />
          Quay lại
        </Link>
        <SubmitButton loading={submitting} loadingText="Đang lập hồ sơ..." fullWidth={false}>
          Lập hồ sơ
        </SubmitButton>
      </div>
    </form>
  );
}

export const RecordCreateForm = withFreshAfterSave(RecordCreateFormBody);
