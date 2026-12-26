"use client";

import Link from "next/link";
import { useMemo, useState, type SubmitEvent } from "react";
import { AuthResult, primaryActionClass } from "@/components/auth/auth-result";
import { Icon } from "@/components/icon";
import { Card } from "@/components/ui/card";
import {
  compactFieldClass,
  FormAlert,
  secondaryButtonClass,
  SelectField,
  SubmitButton,
  TextField,
} from "@/components/ui/form-field";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { dosesRule, REGISTRATION_MESSAGES } from "@/lib/registration-rules";
import { createMyRegistrationAction } from "@/lib/api/customer-actions";
import { createRegistrationAction } from "@/lib/api/staff-schedules-actions";
import type { DangKyTiemResponse, LichTiemChungResponse, NguoiDungResponse, VacXinResponse } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { useNowIsoDateTime } from "@/lib/use-today";
import { fieldRules, rules, type Schema } from "@/lib/validation";
import { useMarkSaved, withFreshAfterSave } from "@/components/ui/fresh-after-save";

interface RegistrationValues {
  maNguoiDung: string;
  maVacXin: string;
  maLichTiem: string;
  soLuong: string;
}

const initialValues: RegistrationValues = { maNguoiDung: "", maVacXin: "", maLichTiem: "", soLuong: "1" };

const customerSchema: Schema<RegistrationValues> = {
  maVacXin: fieldRules.vaccine(),
  soLuong: dosesRule<RegistrationValues>(),
};

const staffSchema: Schema<RegistrationValues> = {
  maNguoiDung: [rules.required<RegistrationValues>(REGISTRATION_MESSAGES.customerRequired)],
  ...customerSchema,
};

const serverFields: [string, keyof RegistrationValues][] = [
  ["khách hàng", "maNguoiDung"],
  ["Khách hàng đã có đăng ký", "maVacXin"],
  ["Lịch tiêm chỉ còn", "maLichTiem"],
  ["Lịch tiêm đã diễn ra", "maLichTiem"],
];

const NO_CUSTOMERS: NguoiDungResponse[] = [];

type RegistrationFormProps =
  | {
      mode: "staff";
      customers: NguoiDungResponse[];
      vaccines: VacXinResponse[];
      schedules: LichTiemChungResponse[];
    }
  | {
      mode: "customer";
      vaccines: VacXinResponse[];
      schedules: LichTiemChungResponse[];
      initialVaccineId?: number;
      initialScheduleId?: number;
    };

function RegistrationFormBody(props: RegistrationFormProps) {
  const { vaccines } = props;
  const isCustomer = props.mode === "customer";
  const customers = props.mode === "staff" ? props.customers : NO_CUSTOMERS;
  const listHref = isCustomer ? "/my-registrations" : "/registrations";
  const form = useForm<RegistrationValues>({
    initialValues: {
      ...initialValues,
      maVacXin: props.mode === "customer" && props.initialVaccineId ? String(props.initialVaccineId) : "",
      maLichTiem: props.mode === "customer" && props.initialScheduleId ? String(props.initialScheduleId) : "",
    },
    schema: isCustomer ? customerSchema : staffSchema,
  });
  const { values, errors, setField } = form;
  const [customerQuery, setCustomerQuery] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<DangKyTiemResponse | null>(null);
  const markSaved = useMarkSaved();
  const now = useNowIsoDateTime();

  const customerOptions = useMemo(() => {
    const q = customerQuery.trim().toLowerCase();
    return customers
      .filter((c) => !q || [c.hoTen, c.soDienThoai, String(c.maNguoiDung)].some((v) => v?.toLowerCase().includes(q)))
      .map((c) => ({ value: String(c.maNguoiDung), label: `${c.hoTen} · ${c.soDienThoai ?? "—"} · KH-${c.maNguoiDung}` }));
  }, [customers, customerQuery]);

  const vaccine = vaccines.find((v) => String(v.maVacXin) === values.maVacXin);
  const schedules = !vaccine
    ? []
    : props.schedules
        .filter((s) => s.maVacXin === vaccine.maVacXin && (!now || s.thoiGianTiem.slice(0, 16) > now))
        .sort((a, b) => a.thoiGianTiem.localeCompare(b.thoiGianTiem));
  const doses = Number(values.soLuong) || 0;
  const total = vaccine?.giaBan != null ? vaccine.giaBan * doses : null;

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;
    setSubmitting(true);
    const request = {
      maVacXin: Number(values.maVacXin),
      maLichTiem: values.maLichTiem ? Number(values.maLichTiem) : null,
      soLuong: Number(values.soLuong),
    };
    const result = isCustomer
      ? await createMyRegistrationAction(request)
      : await createRegistrationAction({ ...request, maNguoiDung: Number(values.maNguoiDung) });
    setSubmitting(false);
    if (result.ok) {
      setCreated(result.data);
      markSaved();
      return;
    }
    const field = serverFields.find(([text]) => result.error.message.includes(text))?.[1];
    if (field && !(isCustomer && field === "maNguoiDung")) form.setFieldError(field, result.error.message);
    else form.setFormError(result.error.message);
  }

  if (created) {
    return (
      <Card title="Đã tạo đăng ký tiêm">
        <div className="p-6">
          <AuthResult
            icon="checkCircle"
            tone="success"
            title="Đăng ký tiêm thành công"
            actions={
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link href={listHref} className={primaryActionClass}>
                  {isCustomer ? "Xem lịch hẹn của tôi" : "Về danh sách đăng ký"}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    form.setValues(initialValues);
                    setCreated(null);
                  }}
                  className={secondaryButtonClass}
                >
                  {isCustomer ? "Đăng ký vắc xin khác" : "Đăng ký cho khách khác"}
                </button>
              </div>
            }
          >
            <p>
              <strong className="text-slate-900">{created.tenNguoiDung}</strong> · {created.tenVacXin} ·{" "}
              {created.soLuong} mũi
            </p>
            <p className="mt-1">
              {created.thoiGianTiem ? `${formatDateTime(created.thoiGianTiem)} · ${created.diaDiem}` : "Chưa chọn đợt tiêm"}
            </p>
            <p className="mt-3 text-xs text-slate-500">
              {isCustomer
                ? "Đăng ký đang chờ trung tâm xác nhận. Bạn sẽ nhận email khi đăng ký được xác nhận."
                : "Đăng ký đang chờ xác nhận. Khách sẽ nhận email khi được xác nhận."}
            </p>
          </AuthResult>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <FormAlert message={form.formError} />
        {!isCustomer && (
          <Card title="Khách hàng" description="Nhân viên đăng ký hộ phải chọn khách hàng.">
            <div className="grid gap-4 p-5 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
              <TextField
                id="tim-khach"
                label="Tìm khách hàng"
                icon="search"
                placeholder="Họ tên, SĐT hoặc mã KH"
                value={customerQuery}
                onChange={(e) => setCustomerQuery(e.target.value)}
              />
              <SelectField
                id={form.fieldId("maNguoiDung")}
                label="Khách hàng"
                required
                icon="user"
                placeholder={customerOptions.length ? "Chọn khách hàng" : "Không tìm thấy khách hàng"}
                options={customerOptions}
                value={values.maNguoiDung}
                onChange={(e) => setField("maNguoiDung", e.target.value)}
                error={errors.maNguoiDung}
              />
            </div>
          </Card>
        )}

        <Card
          title="Vắc xin & đợt tiêm"
          description={
            isCustomer
              ? "Chọn đợt tiêm còn chỗ, hoặc chỉ đăng ký theo vắc xin để trung tâm sắp lịch giúp bạn."
              : "Có thể chỉ đăng ký theo vắc xin và chọn đợt tiêm sau."
          }
        >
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
              onChange={(e) => {
                setField("maVacXin", e.target.value);
                setField("maLichTiem", "");
              }}
              error={errors.maVacXin}
            />
            <SelectField
              id={form.fieldId("maLichTiem")}
              label="Đợt tiêm"
              icon="calendar"
              placeholder={
                !vaccine ? "Chọn vắc xin trước" : schedules.length ? "Chỉ đăng ký theo vắc xin" : "Chưa có đợt tiêm, đăng ký theo vắc xin"
              }
              disabled={!vaccine}
              options={schedules.map((s) => ({
                value: String(s.maLichTiem),
                label: `${formatDateTime(s.thoiGianTiem)} · ${s.diaDiem} · còn ${s.soChoConLai ?? 0} chỗ`,
                disabled: (s.soChoConLai ?? 0) < Math.max(doses, 1),
              }))}
              value={values.maLichTiem}
              onChange={(e) => setField("maLichTiem", e.target.value)}
              error={errors.maLichTiem}
            />
            <div className={compactFieldClass}>
              <TextField
                id={form.fieldId("soLuong")}
                label="Số mũi trong đợt"
                required
                digitsOnly
                maxLength={1}
                value={values.soLuong}
                onChange={(e) => setField("soLuong", e.target.value)}
                error={errors.soLuong}
                hint="Từ 1 đến 5 mũi"
              />
            </div>
          </div>
        </Card>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link href={listHref} className={secondaryButtonClass}>
            <Icon name="chevronRight" className="size-4 rotate-180" />
            Quay lại
          </Link>
          <SubmitButton loading={submitting} loadingText="Đang đăng ký..." fullWidth={false}>
            {isCustomer ? "Đăng ký tiêm" : "Tạo đăng ký"}
          </SubmitButton>
        </div>
      </div>

      <aside>
        <Card title="Tóm tắt">
          <dl className="space-y-3 p-5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Vắc xin</dt>
              <dd className="text-right font-medium text-slate-900">{vaccine?.tenVacXin ?? "—"}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Đơn giá</dt>
              <dd className="font-medium tabular-nums text-slate-900">{formatCurrency(vaccine?.giaBan)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-slate-500">Số mũi</dt>
              <dd className="font-medium tabular-nums text-slate-900">{doses || "—"}</dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-slate-100 pt-3">
              <dt className="font-medium text-slate-700">Thành tiền</dt>
              <dd className="text-lg font-bold tabular-nums text-teal-800">{formatCurrency(total)}</dd>
            </div>
          </dl>
        </Card>
      </aside>
    </form>
  );
}

export const RegistrationForm = withFreshAfterSave(RegistrationFormBody);
