"use client";

import Link from "next/link";
import { useState, type ReactNode, type SubmitEvent } from "react";
import { AuthResult, primaryActionClass } from "@/components/auth/auth-result";
import { Icon, type IconName } from "@/components/icon";
import {
  CheckboxField,
  compactFieldClass,
  FieldRow,
  FormAlert,
  RadioGroupField,
  SubmitButton,
  TextField,
} from "@/components/ui/form-field";
import { PasswordField } from "@/components/ui/password-field";
import { PasswordStrength } from "@/components/ui/password-strength";
import { registerAction } from "@/lib/auth/actions";
import type { GioiTinh, RegisterRequest } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { useTodayIso } from "@/lib/use-today";
import { fieldRules, LIMITS, type Schema } from "@/lib/validation";

interface RegisterFormValues {
  tenDangNhap: string;
  email: string;
  matKhau: string;
  xacNhanMatKhau: string;
  hoTen: string;
  ngaySinh: string;
  gioiTinh: GioiTinh | "";
  soDienThoai: string;
  diaChi: string;
  dongYDieuKhoan: boolean;
}

const initialValues: RegisterFormValues = {
  tenDangNhap: "",
  email: "",
  matKhau: "",
  xacNhanMatKhau: "",
  hoTen: "",
  ngaySinh: "",
  gioiTinh: "",
  soDienThoai: "",
  diaChi: "",
  dongYDieuKhoan: false,
};

const schema: Schema<RegisterFormValues> = {
  tenDangNhap: fieldRules.username(),
  email: fieldRules.email(),
  matKhau: fieldRules.password(),
  xacNhanMatKhau: fieldRules.confirmPassword<RegisterFormValues>("matKhau"),
  hoTen: fieldRules.fullName(),
  ngaySinh: fieldRules.birthDate(),
  soDienThoai: fieldRules.phone(),
  diaChi: fieldRules.address(),
  dongYDieuKhoan: fieldRules.terms(),
};

const genderOptions: { value: GioiTinh; label: string }[] = [
  { value: "NAM", label: "Nam" },
  { value: "NU", label: "Nữ" },
  { value: "KHAC", label: "Khác" },
];

const conflictFields: Record<string, keyof RegisterFormValues> = {
  "Tên đăng nhập đã tồn tại": "tenDangNhap",
  "Email đã được sử dụng": "email",
  "Số điện thoại đã được sử dụng": "soDienThoai",
};

function toRegisterRequest(values: RegisterFormValues): RegisterRequest {
  const blankToNull = (value: string) => (value.trim() ? value.trim() : null);
  return {
    tenDangNhap: values.tenDangNhap.trim(),
    email: values.email.trim(),
    matKhau: values.matKhau,
    hoTen: values.hoTen.trim(),
    ngaySinh: blankToNull(values.ngaySinh),
    gioiTinh: values.gioiTinh || null,
    diaChi: blankToNull(values.diaChi),
    soDienThoai: blankToNull(values.soDienThoai),
  };
}

function FormSection({ title, icon, children }: { title: string; icon: IconName; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-900">
        <span className="flex size-7 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
          <Icon name={icon} className="size-4" />
        </span>
        {title}
      </legend>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

export function RegisterForm() {
  const form = useForm<RegisterFormValues>({ initialValues, schema });
  const { values, errors, setField } = form;
  const [submitting, setSubmitting] = useState(false);
  const yesterday = useTodayIso(-1);
  const [registeredUsername, setRegisteredUsername] = useState<string | null>(null);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;

    setSubmitting(true);
    const result = await registerAction(toRegisterRequest(values));
    setSubmitting(false);

    if (result.ok) {
      setRegisteredUsername(result.data.tenDangNhap);
      return;
    }

    const { message, errors: serverErrors } = result;
    if (serverErrors && Object.keys(serverErrors).length > 0) {
      form.setErrors(serverErrors as Partial<Record<keyof RegisterFormValues, string>>);
      return;
    }
    const field = conflictFields[message];
    if (field) {
      form.setFieldError(field, message);
      return;
    }
    form.setFormError(message);
  }

  if (registeredUsername) {
    return (
      <AuthResult
        icon="checkCircle"
        tone="success"
        title="Đăng ký thành công!"
        actions={
          <Link href="/login" className={primaryActionClass}>
            Đăng nhập ngay
            <Icon name="arrowRight" className="size-4" />
          </Link>
        }
      >
        <p>
          Tài khoản <strong className="text-slate-900">{registeredUsername}</strong> đã được tạo. Vui lòng đăng
          nhập để đặt lịch tiêm và theo dõi hồ sơ tiêm chủng.
        </p>
      </AuthResult>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-7">
      <FormAlert message={form.formError} />

      <FormSection title="Thông tin tài khoản" icon="keyRound">
        <TextField
          id={form.fieldId("tenDangNhap")}
          label="Tên đăng nhập"
          required
          icon="user"
          autoComplete="username"
          placeholder="vd: nguyen.van.a"
          value={values.tenDangNhap}
          onChange={(e) => setField("tenDangNhap", e.target.value)}
          error={errors.tenDangNhap}
          hint="4 – 50 ký tự: chữ không dấu, số, dấu chấm hoặc gạch dưới"
        />
        <TextField
          id={form.fieldId("email")}
          label="Email"
          required
          type="email"
          icon="mail"
          autoComplete="email"
          placeholder="ban@email.com"
          value={values.email}
          onChange={(e) => setField("email", e.target.value)}
          error={errors.email}
          hint="Dùng để nhận thông báo lịch tiêm và khôi phục mật khẩu"
        />
        <div>
          <PasswordField
            id={form.fieldId("matKhau")}
            label="Mật khẩu"
            required
            autoComplete="new-password"
            placeholder={`Tối thiểu ${LIMITS.passwordMin} ký tự`}
            value={values.matKhau}
            onChange={(e) => setField("matKhau", e.target.value)}
            error={errors.matKhau}
          />
          {!errors.matKhau && <PasswordStrength password={values.matKhau} />}
        </div>
        <PasswordField
          id={form.fieldId("xacNhanMatKhau")}
          label="Nhập lại mật khẩu"
          required
          autoComplete="new-password"
          placeholder="Nhập lại mật khẩu"
          value={values.xacNhanMatKhau}
          onChange={(e) => setField("xacNhanMatKhau", e.target.value)}
          error={errors.xacNhanMatKhau}
        />
      </FormSection>

      <div className="border-t border-slate-100" />

      <FormSection title="Thông tin cá nhân" icon="user">
        <div className="sm:col-span-2">
          <TextField
            id={form.fieldId("hoTen")}
            label="Họ và tên"
            required
            icon="user"
            autoComplete="name"
            placeholder="vd: Nguyễn Văn A"
            maxLength={LIMITS.fullName}
            value={values.hoTen}
            onChange={(e) => setField("hoTen", e.target.value)}
            error={errors.hoTen}
          />
        </div>
        <FieldRow className="sm:col-span-2">
          <div className={compactFieldClass}>
            <TextField
              id={form.fieldId("ngaySinh")}
              label="Ngày sinh"
              type="date"
              icon="calendar"
              autoComplete="bday"
              max={yesterday}
              value={values.ngaySinh}
              onChange={(e) => setField("ngaySinh", e.target.value)}
              error={errors.ngaySinh}
            />
          </div>
          <div className={compactFieldClass}>
            <TextField
              id={form.fieldId("soDienThoai")}
              label="Số điện thoại"
              type="tel"
              digitsOnly
              icon="phone"
              autoComplete="tel"
              placeholder="0901234567"
              maxLength={10}
              value={values.soDienThoai}
              onChange={(e) => setField("soDienThoai", e.target.value)}
              error={errors.soDienThoai}
            />
          </div>
          <RadioGroupField
            id={form.fieldId("gioiTinh")}
            label="Giới tính"
            options={genderOptions}
            value={values.gioiTinh}
            onChange={(value) => setField("gioiTinh", value)}
            error={errors.gioiTinh}
          />
        </FieldRow>
        <div className="sm:col-span-2">
          <TextField
            id={form.fieldId("diaChi")}
            label="Địa chỉ"
            icon="mapPin"
            autoComplete="street-address"
            placeholder="Số nhà, đường, phường/xã, tỉnh/thành"
            maxLength={LIMITS.address}
            value={values.diaChi}
            onChange={(e) => setField("diaChi", e.target.value)}
            error={errors.diaChi}
          />
        </div>
      </FormSection>

      <CheckboxField
        id={form.fieldId("dongYDieuKhoan")}
        checked={values.dongYDieuKhoan}
        onChange={(checked) => setField("dongYDieuKhoan", checked)}
        error={errors.dongYDieuKhoan}
      >
        Tôi đồng ý với <span className="font-medium text-teal-700">điều khoản sử dụng</span> và{" "}
        <span className="font-medium text-teal-700">chính sách bảo mật thông tin sức khỏe</span> của trung tâm.
      </CheckboxField>

      <SubmitButton loading={submitting} loadingText="Đang tạo tài khoản...">
        Tạo tài khoản
      </SubmitButton>
    </form>
  );
}
