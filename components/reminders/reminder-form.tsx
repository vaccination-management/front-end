"use client";

import Link from "next/link";
import { useCallback, useMemo, useState, type SubmitEvent } from "react";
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
import { formatDate, formatDateTime, RECORD_TYPE } from "@/lib/format";
import {
  REMINDER_MESSAGES,
  reminderRules,
  type NhacLichTiemResponse,
} from "@/lib/reminders";
import { plannedDosesAction, saveReminderAction } from "@/lib/api/staff-care-actions";
import type { PlannedDose } from "@/lib/next-doses";
import type { NguoiDungResponse } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { useDefaultToday } from "@/lib/use-today";
import { LIMITS, type Schema } from "@/lib/validation";
import { useMarkSaved, withFreshAfterSave } from "@/components/ui/fresh-after-save";

interface ReminderValues {
  maNguoiDung: string;
  email: string;
  thoiGianGui: string;
  ghiChu: string;
}

const schema: Schema<ReminderValues> = {
  maNguoiDung: reminderRules.customer(),
  email: reminderRules.email(),
  ghiChu: reminderRules.note(),
};

interface ReminderFormProps {
  reminder: NhacLichTiemResponse | null;
  customers: NguoiDungResponse[];
  initialCustomerId?: number | null;
  initialDoses?: PlannedDose[];
}

function ReminderFormBody({ reminder, customers, initialCustomerId = null, initialDoses = [] }: ReminderFormProps) {
  const isEdit = reminder !== null;
  const backHref = reminder ? `/reminders/${reminder.maNhacLich}` : "/reminders";
  const customerId = reminder?.maNguoiDung ?? initialCustomerId;
  const form = useForm<ReminderValues>({
    initialValues: {
      maNguoiDung: customerId != null ? String(customerId) : "",
      email: reminder && reminder.email !== customers.find((c) => c.maNguoiDung === customerId)?.email ? (reminder.email ?? "") : "",
      thoiGianGui: reminder?.thoiGianGui.slice(0, 16) ?? "",
      ghiChu: reminder?.ghiChu ?? "",
    },
    schema,
  });
  const { values, errors, setField } = form;
  const [keyword, setKeyword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState<NhacLichTiemResponse | null>(null);
  const markSaved = useMarkSaved();
  const applyDefault = useCallback((value: string) => setField("thoiGianGui", value), [setField]);
  useDefaultToday(values.thoiGianGui, applyDefault, "datetime");

  const options = useMemo(() => {
    const k = keyword.trim().toLowerCase().replace(/\s/g, "");
    return customers
      .filter(
        (c) =>
          String(c.maNguoiDung) === values.maNguoiDung ||
          !k ||
          String(c.maNguoiDung) === k ||
          [c.hoTen, c.soDienThoai, c.email].some((v) => v?.toLowerCase().replace(/\s/g, "").includes(k)),
      )
      .map((c) => ({
        value: String(c.maNguoiDung),
        label: `KH-${c.maNguoiDung} · ${c.hoTen}${c.soDienThoai ? ` · ${c.soDienThoai}` : ""}`,
      }));
  }, [customers, keyword, values.maNguoiDung]);
  const customer = customers.find((c) => String(c.maNguoiDung) === values.maNguoiDung) ?? null;
  const [doses, setDoses] = useState<PlannedDose[]>(initialDoses);

  async function chooseCustomer(value: string) {
    setField("maNguoiDung", value);
    setDoses([]);
    if (value) setDoses(await plannedDosesAction(Number(value)));
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate() || !customer) return;
    if (!values.email.trim() && !customer.email) {
      form.setFieldError("email", REMINDER_MESSAGES.noEmail);
      return;
    }
    setSubmitting(true);
    const result = await saveReminderAction(
      {
        maNguoiDung: customer.maNguoiDung,
        email: values.email.trim() || null,
        thoiGianGui: values.thoiGianGui || null,
        ghiChu: values.ghiChu.trim() || null,
      },
      reminder,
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
      <Card title={isEdit ? "Đã cập nhật nhắc lịch" : "Đã tạo nhắc lịch"}>
        <div className="p-6">
          <AuthResult
            icon="checkCircle"
            tone="success"
            title={isEdit ? "Cập nhật thành công" : "Tạo nhắc lịch thành công"}
            actions={
              <Link href={isEdit ? backHref : "/reminders"} className={primaryActionClass}>
                {isEdit ? "Về chi tiết nhắc lịch" : "Về danh sách nhắc lịch"}
              </Link>
            }
          >
            <p>
              Email nhắc lịch cho <strong className="text-slate-900">{saved.tenNguoiDung}</strong> sẽ được gửi tới{" "}
              <strong className="text-slate-900">{saved.email}</strong> lúc {formatDateTime(saved.thoiGianGui)}.
            </p>
            {reminder?.trangThaiGui === "THAT_BAI" && <p className="mt-1">Nhắc lịch đã chuyển về trạng thái chờ gửi.</p>}
          </AuthResult>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        <FormAlert message={form.formError} />
        {reminder?.trangThaiGui === "THAT_BAI" && (
          <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <Icon name="alertTriangle" className="mt-0.5 size-4 shrink-0" />
            <span>
              Lần gửi trước thất bại: {reminder.loiGui}. Sau khi lưu, nhắc lịch quay về trạng thái chờ gửi.
            </span>
          </div>
        )}
        <Card title="Người nhận">
          <div className="space-y-4 p-5">
            {isEdit ? (
              <div className="rounded-xl bg-slate-50 px-4 py-3 text-sm">
                <p className="font-semibold text-slate-900">{reminder.tenNguoiDung}</p>
                <p className="text-slate-500">KH-{reminder.maNguoiDung} · không đổi được khách hàng của nhắc lịch</p>
              </div>
            ) : (
              <FieldRow>
                <div className="w-full sm:w-64">
                  <TextField
                    id="nl-tim-khach"
                    label="Tìm khách hàng"
                    icon="search"
                    placeholder="Họ tên, số điện thoại, mã KH"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                  />
                </div>
                <div className="w-full sm:min-w-72 sm:flex-1">
                  <SelectField
                    id={form.fieldId("maNguoiDung")}
                    label="Khách hàng"
                    required
                    icon="user"
                    placeholder={options.length ? "Chọn khách hàng" : "Không tìm thấy khách hàng"}
                    options={options}
                    value={values.maNguoiDung}
                    onChange={(e) => chooseCustomer(e.target.value)}
                    error={errors.maNguoiDung}
                  />
                </div>
              </FieldRow>
            )}
            <TextField
              id={form.fieldId("email")}
              label="Email nhận"
              type="email"
              icon="mail"
              maxLength={LIMITS.email}
              placeholder={customer?.email ?? "email@vidu.vn"}
              value={values.email}
              onChange={(e) => setField("email", e.target.value)}
              error={errors.email}
              hint={
                customer?.email
                  ? `Bỏ trống để gửi tới email tài khoản ${customer.email}`
                  : customer
                    ? "Khách chưa có email tài khoản, bắt buộc nhập email nhận"
                    : "Bỏ trống để dùng email tài khoản của khách hàng"
              }
            />
          </div>
        </Card>
        <Card title="Nội dung gửi">
          <div className="space-y-4 p-5">
            <div className="w-full sm:w-64">
              <TextField
                id={form.fieldId("thoiGianGui")}
                label="Thời gian gửi"
                type="datetime-local"
                fieldWidth="full"
                value={values.thoiGianGui}
                onChange={(e) => setField("thoiGianGui", e.target.value)}
                hint="Xóa trống để gửi ở lượt quét kế tiếp (15 phút/lần)"
              />
            </div>
            <TextAreaField
              id={form.fieldId("ghiChu")}
              label="Lời nhắn thêm"
              rows={4}
              maxChars={LIMITS.longText}
              maxLength={LIMITS.longText}
              placeholder="vd: Vui lòng mang theo sổ tiêm chủng khi đến trung tâm."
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
            {isEdit ? "Lưu thay đổi" : "Tạo nhắc lịch"}
          </SubmitButton>
        </div>
      </div>

      <Card title="Email sẽ gồm" description="Các mũi tiêm dự kiến kèm giá và 10 mũi tiêm gần nhất." className="h-fit">
        {!customer ? (
          <p className="px-5 py-8 text-center text-sm text-slate-500">Chọn khách hàng để xem các mũi sắp tới.</p>
        ) : doses.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-slate-500">
            Khách hàng chưa có mũi tiêm dự kiến. Email vẫn gửi lời nhắn và lịch sử tiêm (nếu có).
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {doses.map((d) => (
              <li key={d.maChiTiet} className="flex items-start justify-between gap-3 px-5 py-3 text-sm">
                <div>
                  <p className="font-medium text-slate-900">{d.tenVacXin}</p>
                  <p className="text-xs text-slate-500">{d.lieuLuong ?? "—"}</p>
                </div>
                <div className="text-right">
                  <p className="tabular-nums text-slate-700">{formatDate(d.thoiGianTiemDuKien)}</p>
                  <span
                    className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${RECORD_TYPE[d.loaiBanGhi].className}`}
                  >
                    {RECORD_TYPE[d.loaiBanGhi].label}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </form>
  );
}

export const ReminderForm = withFreshAfterSave(ReminderFormBody);
