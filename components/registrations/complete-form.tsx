"use client";

import Link from "next/link";
import { useState, type SubmitEvent } from "react";
import { AuthResult, primaryActionClass } from "@/components/auth/auth-result";
import { Icon } from "@/components/icon";
import { Card } from "@/components/ui/card";
import {
  FieldRow,
  FormAlert,
  secondaryButtonClass,
  SubmitButton,
  TextAreaField,
  TextField,
} from "@/components/ui/form-field";
import { formatDate, formatDateTime, formatNumber } from "@/lib/format";
import { REGISTRATION_MESSAGES } from "@/lib/registration-rules";
import { completeRegistrationAction } from "@/lib/api/staff-schedules-actions";
import type { DangKyTiemResponse, KhoVacXinResponse, VacXinResponse } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { useNowIsoDateTime } from "@/lib/use-today";
import { fieldRules, LIMITS, MESSAGES, rules, type Schema } from "@/lib/validation";
import { useMarkSaved, withFreshAfterSave } from "@/components/ui/fresh-after-save";

interface CompleteValues {
  maLoKho: string;
  lieuLuong: string;
  phanUngSauTiem: string;
  thoiGianTiemTiepTheo: string;
}

interface CompleteFormProps {
  registration: DangKyTiemResponse;
  vaccine: VacXinResponse | null;
  lots: KhoVacXinResponse[];
}

function CompleteFormBody({ registration, vaccine, lots }: CompleteFormProps) {
  const backHref = `/registrations/${registration.maDangKy}`;
  const mustPickLot = lots.length > 1;
  const schema: Schema<CompleteValues> = {
    maLoKho: mustPickLot ? [rules.required<CompleteValues>(REGISTRATION_MESSAGES.lotRequired)] : [],
    lieuLuong: fieldRules.dose(),
    phanUngSauTiem: fieldRules.reaction(),
    thoiGianTiemTiepTheo: [rules.futureDateTime<CompleteValues>(MESSAGES.nextDoseFuture)],
  };
  const form = useForm<CompleteValues>({
    initialValues: { maLoKho: lots.length === 1 ? String(lots[0].maLoKho) : "", lieuLuong: "", phanUngSauTiem: "", thoiGianTiemTiepTheo: "" },
    schema,
    idPrefix: "tiem-",
  });
  const { values, errors, setField } = form;
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const markSaved = useMarkSaved();
  const now = useNowIsoDateTime();

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;
    setSubmitting(true);
    const result = await completeRegistrationAction(registration, {
      maLoKho: values.maLoKho ? Number(values.maLoKho) : null,
      lieuLuong: values.lieuLuong.trim() || null,
      phanUngSauTiem: values.phanUngSauTiem.trim() || null,
      thoiGianTiemTiepTheo: values.thoiGianTiemTiepTheo ? `${values.thoiGianTiemTiepTheo}:00` : null,
    });
    setSubmitting(false);
    if (!result.ok) {
      if (result.error.message.includes("lô")) form.setFieldError("maLoKho", result.error.message);
      else form.setFormError(result.error.message);
      return;
    }
    setDone(true);
    markSaved();
  }

  if (done) {
    const lot = lots.find((l) => String(l.maLoKho) === values.maLoKho);
    return (
      <Card title="Đã ghi nhận mũi tiêm">
        <div className="p-6">
          <AuthResult
            icon="checkCircle"
            tone="success"
            title="Ghi nhận đã tiêm thành công"
            actions={
              <Link href="/registrations" className={primaryActionClass}>
                Về danh sách đăng ký
              </Link>
            }
          >
            <p>
              {registration.tenNguoiDung} · {registration.tenVacXin} · {registration.soLuong} mũi
              {lot && ` · lô ${lot.soLo}`}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Đã xuất kho và cập nhật lịch sử tiêm vào hồ sơ bệnh án của khách.
            </p>
          </AuthResult>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <FormAlert message={form.formError} />

      <Card
        title="Lô vắc xin đã dùng"
        description={
          lots.length === 0
            ? "Không còn lô còn hạn cho vắc xin này."
            : mustPickLot
              ? "Vắc xin có nhiều lô còn hạn, chọn đúng lô đã tiêm (ưu tiên lô hết hạn sớm nhất)."
              : "Chỉ có một lô còn hạn, hệ thống tự dùng lô này."
        }
      >
        {lots.length > 0 && (
          <ul className="divide-y divide-slate-100" role="radiogroup" aria-label="Chọn lô vắc xin">
            {lots.map((lot, index) => {
              const checked = values.maLoKho === String(lot.maLoKho);
              const enough = lot.soLuongTon >= registration.soLuong;
              return (
                <li key={lot.maLoKho}>
                  <label
                    className={`flex cursor-pointer items-center gap-4 px-5 py-3 transition ${
                      checked ? "bg-teal-50/70" : "hover:bg-slate-50"
                    } ${enough ? "" : "cursor-not-allowed opacity-50"}`}
                  >
                    <input
                      id={index === 0 ? form.fieldId("maLoKho") : undefined}
                      type="radio"
                      name="maLoKho"
                      value={lot.maLoKho}
                      checked={checked}
                      disabled={!enough}
                      onChange={() => setField("maLoKho", String(lot.maLoKho))}
                      className="size-4.5 accent-teal-700"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium tabular-nums text-slate-900">Lô {lot.soLo}</span>
                      <span className="block text-xs text-slate-500">
                        Hạn dùng {formatDate(lot.hanSuDung)}
                        {index === 0 && " · hết hạn sớm nhất"}
                      </span>
                    </span>
                    <span className="text-sm tabular-nums text-slate-700">Tồn {formatNumber(lot.soLuongTon)}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        )}
        {errors.maLoKho && (
          <p id={`${form.fieldId("maLoKho")}-error`} className="border-t border-slate-100 px-5 py-3 text-xs text-rose-600">
            {errors.maLoKho}
          </p>
        )}
      </Card>

      <Card title="Thông tin sau tiêm">
        <div className="space-y-4 p-5">
          <FieldRow>
            <div className="w-full sm:w-52">
              <TextField
                id={form.fieldId("lieuLuong")}
                label="Liều lượng"
                maxLength={LIMITS.dose}
                placeholder={vaccine?.hamLuong ?? "vd: 0,5 ml"}
                value={values.lieuLuong}
                onChange={(e) => setField("lieuLuong", e.target.value)}
                error={errors.lieuLuong}
                hint="Bỏ trống để lấy hàm lượng vắc xin"
              />
            </div>
            <div className="w-full sm:w-60">
              <TextField
                id={form.fieldId("thoiGianTiemTiepTheo")}
                label="Hẹn mũi tiếp theo"
                type="datetime-local"
                icon="calendar"
                fieldWidth="full"
                min={now}
                value={values.thoiGianTiemTiepTheo}
                onChange={(e) => setField("thoiGianTiemTiepTheo", e.target.value)}
                error={errors.thoiGianTiemTiepTheo}
                hint="Bỏ trống nếu không cần tiêm nhắc"
              />
            </div>
          </FieldRow>
          <TextAreaField
            id={form.fieldId("phanUngSauTiem")}
            label="Phản ứng sau tiêm"
            rows={3}
            maxChars={LIMITS.longText}
            placeholder="Bỏ trống nếu bình thường sau 30 phút theo dõi"
            value={values.phanUngSauTiem}
            onChange={(e) => setField("phanUngSauTiem", e.target.value)}
            error={errors.phanUngSauTiem}
          />
          <p className="text-xs text-slate-500">
            Đăng ký {registration.soLuong} mũi · đợt tiêm {formatDateTime(registration.thoiGianTiem)}
          </p>
        </div>
      </Card>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href={backHref} className={secondaryButtonClass}>
          <Icon name="chevronRight" className="size-4 rotate-180" />
          Quay lại
        </Link>
        <SubmitButton loading={submitting} loadingText="Đang ghi nhận..." fullWidth={false}>
          Ghi nhận đã tiêm
        </SubmitButton>
      </div>
    </form>
  );
}

export const CompleteForm = withFreshAfterSave(CompleteFormBody);
