"use client";

import Link from "next/link";
import { useState, type SubmitEvent } from "react";
import { AuthResult, primaryActionClass } from "@/components/auth/auth-result";
import { Icon } from "@/components/icon";
import { Card } from "@/components/ui/card";
import { FormAlert, secondaryButtonClass, SubmitButton } from "@/components/ui/form-field";
import { updateEmployeeAction } from "@/lib/api/staff-people-actions";
import type { NhanVienResponse } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { EmployeeProfileCard, employeeProfileSchema, type EmployeeProfileValues } from "./employee-profile-card";
import { useMarkSaved, withFreshAfterSave } from "@/components/ui/fresh-after-save";

function EmployeeEditFormBody({ employee }: { employee: NhanVienResponse }) {
  const backHref = `/employees/${employee.maNhanVien}`;
  const form = useForm<EmployeeProfileValues>({
    initialValues: {
      hoTen: employee.hoTen,
      cmnd: employee.cmnd,
      diaChi: employee.diaChi,
      moTa: employee.moTa ?? "",
    },
    schema: employeeProfileSchema,
  });
  const { values, errors, setField } = form;
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState<NhanVienResponse | null>(null);
  const markSaved = useMarkSaved();

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;
    setSubmitting(true);
    const result = await updateEmployeeAction(employee, {
      hoTen: values.hoTen.trim(),
      cmnd: values.cmnd.trim(),
      diaChi: values.diaChi.trim(),
      moTa: values.moTa.trim() ? values.moTa.trim() : null,
    });
    setSubmitting(false);
    if (result.ok) {
      setSaved(result.data);
      markSaved();
      return;
    }
    if (result.error.message === "CMND/CCCD đã được sử dụng") form.setFieldError("cmnd", result.error.message);
    else form.setFormError(result.error.message);
  }

  if (saved) {
    return (
      <Card title="Đã cập nhật hồ sơ nhân viên">
        <div className="p-6">
          <AuthResult
            icon="checkCircle"
            tone="success"
            title="Cập nhật thành công"
            actions={
              <Link href={backHref} className={primaryActionClass}>
                Về chi tiết nhân viên
              </Link>
            }
          >
            <p>
              <strong className="text-slate-900">{saved.hoTen}</strong> · CMND/CCCD {saved.cmnd}
            </p>
          </AuthResult>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <FormAlert message={form.formError} />
      <p className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-800">
        <Icon name="alertCircle" className="mt-0.5 size-4 shrink-0" />
        Vai trò và trạng thái tài khoản được thay đổi tại mục Tài khoản &amp; phân quyền.
      </p>
      <EmployeeProfileCard
        values={values}
        errors={errors}
        fieldId={form.fieldId}
        onChange={(field, value) => setField(field, value)}
      />
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href={backHref} className={secondaryButtonClass}>
          <Icon name="chevronRight" className="size-4 rotate-180" />
          Quay lại
        </Link>
        <SubmitButton loading={submitting} loadingText="Đang lưu..." fullWidth={false}>
          Lưu thay đổi
        </SubmitButton>
      </div>
    </form>
  );
}

export const EmployeeEditForm = withFreshAfterSave(EmployeeEditFormBody);
