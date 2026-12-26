"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import { AuthResult, linkActionClass, primaryActionClass } from "@/components/auth/auth-result";
import { Icon } from "@/components/icon";
import { Card } from "@/components/ui/card";
import {
  FieldRow,
  FormAlert,
  RadioGroupField,
  secondaryButtonClass,
  SelectField,
  SubmitButton,
  TextAreaField,
  TextField,
} from "@/components/ui/form-field";
import type { PhanHoiSauTiemResponse } from "@/lib/feedback";
import { formatDateTime } from "@/lib/format";
import { submitReactionAction } from "@/lib/api/customer-actions";
import { REACTION_LIMITS, REACTION_MESSAGES, reactionRules } from "@/lib/my-reactions";
import { siteConfig } from "@/lib/site";
import type { LichSuTiemKeDonResponse, VacXinResponse } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { useNowIsoDateTime } from "@/lib/use-today";
import type { Schema } from "@/lib/validation";
import { useMarkSaved, withFreshAfterSave } from "@/components/ui/fresh-after-save";

type Source = "trung-tam" | "noi-khac";

interface ReactionValues {
  nguon: Source;
  maChiTiet: string;
  maVacXin: string;
  thoiGianTiem: string;
  diaDiemTiem: string;
  nhanVienPhuTrach: string;
  ketQuaTrieuChung: string;
}

const schema: Schema<ReactionValues> = {
  maChiTiet: [(v, values) => (values.nguon === "trung-tam" && !v ? REACTION_MESSAGES.shotRequired : undefined)],
  maVacXin: [(v, values) => (values.nguon === "noi-khac" && !v ? REACTION_MESSAGES.vaccineRequired : undefined)],
  thoiGianTiem: reactionRules.shotTime(),
  diaDiemTiem: reactionRules.place(),
  nhanVienPhuTrach: reactionRules.staff(),
  ketQuaTrieuChung: reactionRules.symptom(),
};

const blankToNull = (value: string) => (value.trim() ? value.trim() : null);

interface ReactionFormProps {
  shots: LichSuTiemKeDonResponse[];
  vaccines: VacXinResponse[];
  reportedCount: Record<number, number>;
}

function ReactionFormBody({ shots, vaccines, reportedCount }: ReactionFormProps) {
  const params = useSearchParams();
  const preset = shots.find((s) => String(s.maChiTiet) === params.get("maChiTiet"));
  const form = useForm<ReactionValues>({
    initialValues: {
      nguon: shots.length === 0 ? "noi-khac" : "trung-tam",
      maChiTiet: preset ? String(preset.maChiTiet) : shots.length === 1 ? String(shots[0].maChiTiet) : "",
      maVacXin: "",
      thoiGianTiem: "",
      diaDiemTiem: "",
      nhanVienPhuTrach: "",
      ketQuaTrieuChung: "",
    },
    schema,
  });
  const { values, errors, setField } = form;
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState<PhanHoiSauTiemResponse | null>(null);
  const markSaved = useMarkSaved();
  const now = useNowIsoDateTime();
  const atCenter = values.nguon === "trung-tam";
  const shot = shots.find((s) => String(s.maChiTiet) === values.maChiTiet);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;
    setSubmitting(true);
    const result = await submitReactionAction(
      atCenter
        ? {
            maChiTiet: Number(values.maChiTiet),
            maVacXin: null,
            thoiGianTiem: null,
            diaDiemTiem: null,
            nhanVienPhuTrach: null,
            ketQuaTrieuChung: values.ketQuaTrieuChung.trim(),
          }
        : {
            maChiTiet: null,
            maVacXin: Number(values.maVacXin),
            thoiGianTiem: values.thoiGianTiem || null,
            diaDiemTiem: blankToNull(values.diaDiemTiem),
            nhanVienPhuTrach: blankToNull(values.nhanVienPhuTrach),
            ketQuaTrieuChung: values.ketQuaTrieuChung.trim(),
          },
    );
    setSubmitting(false);
    if (!result.ok) {
      const fieldErrors = Object.entries(result.error.errors ?? {}).filter(([name]) => name in values) as [
        keyof ReactionValues,
        string,
      ][];
      if (fieldErrors.length > 0) for (const [name, message] of fieldErrors) form.setFieldError(name, message);
      else form.setFormError(result.error.message);
      return;
    }
    setSent(result.data);
    markSaved();
  }

  if (sent) {
    return (
      <Card title="Đã gửi phản hồi">
        <div className="p-6">
          <AuthResult
            icon="checkCircle"
            tone="success"
            title="Cảm ơn bạn đã báo phản ứng sau tiêm"
            actions={
              <>
                <Link href="/my-reactions" className={primaryActionClass}>
                  Xem phản hồi đã gửi
                </Link>
                <Link href="/profile" className={linkActionClass}>
                  Về hồ sơ cá nhân
                </Link>
              </>
            }
          >
            <p>
              Bác sĩ của trung tâm sẽ xem phản hồi về mũi <strong className="text-slate-900">{sent.tenVacXin}</strong> và
              liên hệ lại nếu cần theo dõi thêm.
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
        <Card title="Mũi tiêm" description="Chọn mũi tiêm bạn gặp phản ứng.">
          <div className="space-y-4 p-5">
            <RadioGroupField<Source>
              id={form.fieldId("nguon")}
              label="Bạn đã tiêm ở đâu?"
              options={[
                { value: "trung-tam", label: "Tại trung tâm" },
                { value: "noi-khac", label: "Nơi khác" },
              ]}
              value={values.nguon}
              onChange={(v) => setField("nguon", v)}
            />
            {atCenter ? (
              <>
                <SelectField
                  id={form.fieldId("maChiTiet")}
                  label="Mũi tiêm"
                  required
                  icon="syringe"
                  placeholder={shots.length ? "Chọn mũi tiêm" : "Bạn chưa có mũi tiêm nào tại trung tâm"}
                  options={shots.map((s) => ({
                    value: String(s.maChiTiet),
                    label: `${s.tenVacXin} · ${formatDateTime(s.thoiGianTiem)}${
                      reportedCount[s.maChiTiet] ? ` · đã báo ${reportedCount[s.maChiTiet]} lần` : ""
                    }`,
                  }))}
                  value={values.maChiTiet}
                  onChange={(e) => setField("maChiTiet", e.target.value)}
                  error={errors.maChiTiet}
                />
                {shot && (
                  <dl className="grid gap-3 rounded-xl bg-slate-50 px-4 py-3 text-sm sm:grid-cols-3">
                    <div>
                      <dt className="text-xs text-slate-500">Địa điểm</dt>
                      <dd className="font-medium text-slate-900">{shot.diaDiem ?? "—"}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Người tiêm</dt>
                      <dd className="font-medium text-slate-900">{shot.tenNhanVien ?? "—"}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Liều · số lô</dt>
                      <dd className="font-medium text-slate-900">
                        {[shot.lieuLuong, shot.soLo].filter(Boolean).join(" · ") || "—"}
                      </dd>
                    </div>
                  </dl>
                )}
              </>
            ) : (
              <>
                <FieldRow>
                  <div className="w-full sm:min-w-64 sm:flex-1">
                    <SelectField
                      id={form.fieldId("maVacXin")}
                      label="Vắc xin đã tiêm"
                      required
                      icon="vial"
                      placeholder="Chọn vắc xin"
                      options={vaccines.map((v) => ({ value: String(v.maVacXin), label: v.tenVacXin }))}
                      value={values.maVacXin}
                      onChange={(e) => setField("maVacXin", e.target.value)}
                      error={errors.maVacXin}
                    />
                  </div>
                  <div className="w-full sm:w-64">
                    <TextField
                      id={form.fieldId("thoiGianTiem")}
                      label="Thời gian tiêm"
                      type="datetime-local"
                      fieldWidth="full"
                      max={now}
                      value={values.thoiGianTiem}
                      onChange={(e) => setField("thoiGianTiem", e.target.value)}
                      error={errors.thoiGianTiem}
                    />
                  </div>
                </FieldRow>
                <FieldRow>
                  <div className="w-full sm:min-w-64 sm:flex-1">
                    <TextField
                      id={form.fieldId("diaDiemTiem")}
                      label="Nơi tiêm"
                      icon="mapPin"
                      maxLength={REACTION_LIMITS.place}
                      placeholder="vd: Trạm y tế Phường 5"
                      value={values.diaDiemTiem}
                      onChange={(e) => setField("diaDiemTiem", e.target.value)}
                      error={errors.diaDiemTiem}
                    />
                  </div>
                  <div className="w-full sm:w-64">
                    <TextField
                      id={form.fieldId("nhanVienPhuTrach")}
                      label="Người tiêm"
                      icon="user"
                      fieldWidth="full"
                      maxLength={REACTION_LIMITS.staff}
                      value={values.nhanVienPhuTrach}
                      onChange={(e) => setField("nhanVienPhuTrach", e.target.value)}
                      error={errors.nhanVienPhuTrach}
                    />
                  </div>
                </FieldRow>
              </>
            )}
          </div>
        </Card>

        <Card title="Triệu chứng">
          <div className="p-5">
            <TextAreaField
              id={form.fieldId("ketQuaTrieuChung")}
              label="Bạn gặp phản ứng gì?"
              required
              rows={5}
              maxChars={REACTION_LIMITS.symptom}
              maxLength={REACTION_LIMITS.symptom}
              placeholder="vd: Sốt 38,5°C sau tiêm 6 giờ, sưng đỏ chỗ tiêm khoảng 3 cm, đã uống hạ sốt."
              value={values.ketQuaTrieuChung}
              onChange={(e) => setField("ketQuaTrieuChung", e.target.value)}
              error={errors.ketQuaTrieuChung}
              hint="Ghi rõ thời điểm xuất hiện, mức độ và cách bạn đã xử lý"
            />
          </div>
        </Card>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Link href="/my-reactions" className={secondaryButtonClass}>
            <Icon name="chevronRight" className="size-4 rotate-180" />
            Quay lại
          </Link>
          <SubmitButton loading={submitting} loadingText="Đang gửi..." fullWidth={false}>
            Gửi phản hồi
          </SubmitButton>
        </div>
      </div>

      <div className="h-fit rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
        <div className="flex items-center gap-2 font-semibold">
          <Icon name="alertTriangle" className="size-5" />
          Trường hợp khẩn cấp
        </div>
        <p className="mt-2">
          Nếu khó thở, tím tái, sốt cao trên 39°C không hạ, co giật hoặc li bì, hãy đến cơ sở y tế gần nhất hoặc gọi 115
          ngay. Không chờ trả lời qua biểu mẫu này.
        </p>
        <p className="mt-3">
          Hotline trung tâm: <strong>{siteConfig.hotline}</strong>
        </p>
      </div>
    </form>
  );
}

export const ReactionForm = withFreshAfterSave(ReactionFormBody);
