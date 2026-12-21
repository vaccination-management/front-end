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
  SelectField,
  SubmitButton,
  TextAreaField,
  TextField,
} from "@/components/ui/form-field";
import { PasswordField } from "@/components/ui/password-field";
import { PasswordStrength } from "@/components/ui/password-strength";
import { ROLE_LABELS } from "@/lib/format";
import { mockCreateEmployee } from "@/lib/mock-api";
import type { CreateEmployeeRequest, NhanVienResponse, VaiTroResponse } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { fieldRules, LIMITS, type Schema } from "@/lib/validation";

interface EmployeeFormValues {
  tenDangNhap: string;
  matKhau: string;
  maVaiTro: string;
  email: string;
  hoTen: string;
  cmnd: string;
  diaChi: string;
  moTa: string;
}

const initialValues: EmployeeFormValues = {
  tenDangNhap: "",
  matKhau: "",
  maVaiTro: "",
  email: "",
  hoTen: "",
  cmnd: "",
  diaChi: "",
  moTa: "",
};

const schema: Schema<EmployeeFormValues> = {
  tenDangNhap: fieldRules.username(),
  matKhau: fieldRules.password(),
  maVaiTro: fieldRules.role(),
  email: fieldRules.optionalEmail(),
  hoTen: fieldRules.fullName(),
  cmnd: fieldRules.cmnd(),
  diaChi: fieldRules.residence(),
  moTa: fieldRules.description(),
};

const conflictFields: Record<string, keyof EmployeeFormValues> = {
  "Tên đăng nhập đã tồn tại": "tenDangNhap",
  "Email đã được sử dụng": "email",
};

const PASSWORD_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#$%";

function generateTemporaryPassword(length = 10) {
  const bytes = new Uint32Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => PASSWORD_CHARS[b % PASSWORD_CHARS.length]).join("");
}

function toRequest(values: EmployeeFormValues): CreateEmployeeRequest {
  const blankToNull = (value: string) => (value.trim() ? value.trim() : null);
  return {
    tenDangNhap: values.tenDangNhap.trim(),
    matKhau: values.matKhau,
    email: blankToNull(values.email),
    maVaiTro: Number(values.maVaiTro),
    hoTen: values.hoTen.trim(),
    cmnd: values.cmnd.trim(),
    diaChi: values.diaChi.trim(),
    moTa: blankToNull(values.moTa),
  };
}

export function EmployeeForm({ roles }: { roles: VaiTroResponse[] }) {
  const form = useForm<EmployeeFormValues>({ initialValues, schema });
  const { values, errors, setField } = form;
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<NhanVienResponse | null>(null);
  const selectedRole = roles.find((r) => String(r.maVaiTro) === values.maVaiTro);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;
    setSubmitting(true);
    const result = await mockCreateEmployee(toRequest(values));
    setSubmitting(false);
    if (result.ok) {
      setCreated(result.data);
      return;
    }
    const field = conflictFields[result.error.message];
    if (field) form.setFieldError(field, result.error.message);
    else form.setFormError(result.error.message);
  }

  function resetForm() {
    form.setValues(initialValues);
    form.setErrors({});
    setCreated(null);
  }

  if (created) {
    return (
      <Card title="Đã tạo tài khoản nhân viên">
        <div className="p-6">
          <AuthResult
            icon="checkCircle"
            tone="success"
            title="Tạo tài khoản thành công"
            actions={
              <div className="flex flex-col gap-3 sm:flex-row">
                <Link href="/employees" className={primaryActionClass}>
                  Về danh sách nhân viên
                </Link>
                <button type="button" onClick={resetForm} className={secondaryButtonClass}>
                  Tạo nhân viên khác
                </button>
              </div>
            }
          >
            <p>
              <strong className="text-slate-900">{created.hoTen}</strong> · @{created.tenDangNhap} ·{" "}
              {created.tenVaiTro && ROLE_LABELS[created.tenVaiTro]}
            </p>
            <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-left text-xs text-amber-800">
              Hãy gửi mật khẩu tạm thời cho nhân viên qua kênh an toàn và yêu cầu đổi mật khẩu ở lần đăng nhập đầu.
              {created.email && " Nhân viên cũng nhận email kèm liên kết đổi mật khẩu (email không chứa mật khẩu)."}
            </p>
          </AuthResult>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <FormAlert message={form.formError} />

      <Card title="Tài khoản đăng nhập" description="Thông tin dùng để nhân viên đăng nhập hệ thống.">
        <div className="grid gap-4 p-5 sm:grid-cols-2">
          <TextField
            id={form.fieldId("tenDangNhap")}
            label="Tên đăng nhập"
            required
            icon="user"
            autoComplete="off"
            placeholder="vd: nv.lan"
            value={values.tenDangNhap}
            onChange={(e) => setField("tenDangNhap", e.target.value)}
            error={errors.tenDangNhap}
            hint="4 – 50 ký tự: chữ không dấu, số, dấu chấm hoặc gạch dưới"
          />
          <div>
            <PasswordField
              id={form.fieldId("matKhau")}
              label="Mật khẩu tạm thời"
              required
              autoComplete="new-password"
              placeholder={`Tối thiểu ${LIMITS.passwordMin} ký tự`}
              value={values.matKhau}
              onChange={(e) => setField("matKhau", e.target.value)}
              error={errors.matKhau}
              labelAction={
                <button
                  type="button"
                  onClick={() => setField("matKhau", generateTemporaryPassword())}
                  className="inline-flex items-center gap-1 text-sm font-medium text-teal-700 hover:text-teal-800"
                >
                  <Icon name="keyRound" className="size-4" />
                  Tạo ngẫu nhiên
                </button>
              }
            />
            {!errors.matKhau && <PasswordStrength password={values.matKhau} />}
          </div>
          <SelectField
            id={form.fieldId("maVaiTro")}
            label="Phân quyền"
            required
            icon="keyRound"
            placeholder="Chọn vai trò"
            options={roles.map((r) => ({ value: String(r.maVaiTro), label: ROLE_LABELS[r.tenVaiTro] }))}
            value={values.maVaiTro}
            onChange={(e) => setField("maVaiTro", e.target.value)}
            error={errors.maVaiTro}
            hint={selectedRole?.moTa ?? undefined}
          />
          <TextField
            id={form.fieldId("email")}
            label="Email"
            type="email"
            icon="mail"
            autoComplete="off"
            placeholder="nhanvien@email.com"
            value={values.email}
            onChange={(e) => setField("email", e.target.value)}
            error={errors.email}
            hint="Không bắt buộc. Nếu có, nhân viên nhận liên kết đổi mật khẩu qua email."
          />
        </div>
      </Card>

      <Card title="Thông tin nhân viên" description="Hồ sơ nhân viên theo giấy tờ tùy thân.">
        <div className="space-y-4 p-5">
          <FieldRow>
            <div className="w-full sm:min-w-72 sm:flex-1">
              <TextField
                id={form.fieldId("hoTen")}
                label="Họ và tên"
                required
                icon="user"
                maxLength={LIMITS.fullName}
                placeholder="vd: Trần Thị Lan"
                value={values.hoTen}
                onChange={(e) => setField("hoTen", e.target.value)}
                error={errors.hoTen}
              />
            </div>
            <div className={compactFieldClass}>
              <TextField
                id={form.fieldId("cmnd")}
                label="CMND/CCCD"
                required
                digitsOnly
                maxLength={12}
                placeholder="9 hoặc 12 chữ số"
                value={values.cmnd}
                onChange={(e) => setField("cmnd", e.target.value)}
                error={errors.cmnd}
              />
            </div>
          </FieldRow>
          <TextField
            id={form.fieldId("diaChi")}
            label="Nơi ở"
            required
            icon="mapPin"
            maxLength={LIMITS.address}
            placeholder="Số nhà, đường, phường/xã, tỉnh/thành"
            value={values.diaChi}
            onChange={(e) => setField("diaChi", e.target.value)}
            error={errors.diaChi}
          />
          <TextAreaField
            id={form.fieldId("moTa")}
            label="Mô tả"
            rows={4}
            maxChars={LIMITS.description}
            placeholder="Chuyên môn, bằng cấp, khoa/phòng công tác..."
            value={values.moTa}
            onChange={(e) => setField("moTa", e.target.value)}
            error={errors.moTa}
          />
        </div>
      </Card>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href="/employees" className={secondaryButtonClass}>
          <Icon name="chevronRight" className="size-4 rotate-180" />
          Quay lại
        </Link>
        <SubmitButton loading={submitting} loadingText="Đang tạo tài khoản..." fullWidth={false}>
          Tạo tài khoản
        </SubmitButton>
      </div>
    </form>
  );
}
