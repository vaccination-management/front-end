export type Rule<T> = (value: unknown, values: T) => string | undefined;
export type Schema<T> = Partial<{ [K in keyof T]: Rule<T>[] }>;
export type FormErrors<T> = Partial<Record<keyof T, string>>;

export const PATTERNS = {
  username: /^[a-zA-Z0-9._]{4,50}$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^0\d{9}$/,
};

export const LIMITS = {
  email: 100,
  passwordMin: 6,
  passwordMax: 100,
  fullName: 100,
  address: 255,
  guardian: 100,
  question: 2000,
};

export const MESSAGES = {
  usernameRequired: "Tên đăng nhập không được để trống",
  usernameFormat: "Tên đăng nhập từ 4 đến 50 ký tự, chỉ gồm chữ không dấu, số, dấu chấm hoặc gạch dưới",
  emailRequired: "Email không được để trống",
  emailFormat: "Email không đúng định dạng",
  emailMax: `Email tối đa ${LIMITS.email} ký tự`,
  passwordRequired: (label = "Mật khẩu") => `${label} không được để trống`,
  passwordLength: (label = "Mật khẩu") => `${label} từ ${LIMITS.passwordMin} đến ${LIMITS.passwordMax} ký tự`,
  passwordConfirmRequired: (label = "mật khẩu") => `Xác nhận ${label} không được để trống`,
  passwordMismatch: "Mật khẩu xác nhận không khớp",
  currentPasswordRequired: "Mật khẩu hiện tại không được để trống",
  passwordSameAsCurrent: "Mật khẩu mới phải khác mật khẩu hiện tại",
  guardianMax: `Người giám hộ tối đa ${LIMITS.guardian} ký tự`,
  fullNameRequired: "Họ tên không được để trống",
  fullNameMax: `Họ tên tối đa ${LIMITS.fullName} ký tự`,
  birthDatePast: "Ngày sinh phải là ngày trong quá khứ",
  phoneFormat: "Số điện thoại phải gồm 10 chữ số, bắt đầu bằng 0",
  addressMax: `Địa chỉ tối đa ${LIMITS.address} ký tự`,
  questionRequired: "Nội dung câu hỏi không được để trống",
  questionMax: `Nội dung câu hỏi tối đa ${LIMITS.question} ký tự`,
  termsRequired: "Bạn cần đồng ý với điều khoản sử dụng",
};

function asText(value: unknown): string {
  return typeof value === "string" ? value : value == null ? "" : String(value);
}

export function isoDateFromToday(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function todayIsoDate(): string {
  return isoDateFromToday(0);
}

export const rules = {
  required:
    <T>(message: string): Rule<T> =>
    (value) =>
      asText(value).trim() ? undefined : message,
  checked:
    <T>(message: string): Rule<T> =>
    (value) =>
      value === true ? undefined : message,
  pattern:
    <T>(regex: RegExp, message: string): Rule<T> =>
    (value) => {
      const text = asText(value).trim();
      return !text || regex.test(text) ? undefined : message;
    },
  length:
    <T>(min: number, max: number, message: string): Rule<T> =>
    (value) => {
      const text = asText(value);
      return !text || (text.length >= min && text.length <= max) ? undefined : message;
    },
  maxLength:
    <T>(max: number, message: string): Rule<T> =>
    (value) =>
      asText(value).trim().length <= max ? undefined : message,
  pastDate:
    <T>(message: string): Rule<T> =>
    (value) => {
      const text = asText(value);
      return !text || text < todayIsoDate() ? undefined : message;
    },
  matches:
    <T>(field: keyof T, message: string): Rule<T> =>
    (value, values) =>
      !asText(value) || value === values[field] ? undefined : message,
  differs:
    <T>(field: keyof T, message: string): Rule<T> =>
    (value, values) =>
      !asText(value) || value !== values[field] ? undefined : message,
};

export const fieldRules = {
  loginUsername: <T>() => [rules.required<T>(MESSAGES.usernameRequired)],
  loginPassword: <T>() => [rules.required<T>(MESSAGES.passwordRequired())],
  username: <T>() => [
    rules.required<T>(MESSAGES.usernameRequired),
    rules.pattern<T>(PATTERNS.username, MESSAGES.usernameFormat),
  ],
  email: <T>() => [
    rules.required<T>(MESSAGES.emailRequired),
    rules.pattern<T>(PATTERNS.email, MESSAGES.emailFormat),
    rules.maxLength<T>(LIMITS.email, MESSAGES.emailMax),
  ],
  password: <T>(label = "Mật khẩu") => [
    rules.required<T>(MESSAGES.passwordRequired(label)),
    rules.length<T>(LIMITS.passwordMin, LIMITS.passwordMax, MESSAGES.passwordLength(label)),
  ],
  confirmPassword: <T>(passwordField: keyof T, label = "mật khẩu") => [
    rules.required<T>(MESSAGES.passwordConfirmRequired(label)),
    rules.matches<T>(passwordField, MESSAGES.passwordMismatch),
  ],
  fullName: <T>() => [
    rules.required<T>(MESSAGES.fullNameRequired),
    rules.maxLength<T>(LIMITS.fullName, MESSAGES.fullNameMax),
  ],
  birthDate: <T>() => [rules.pastDate<T>(MESSAGES.birthDatePast)],
  phone: <T>() => [rules.pattern<T>(PATTERNS.phone, MESSAGES.phoneFormat)],
  address: <T>() => [rules.maxLength<T>(LIMITS.address, MESSAGES.addressMax)],
  guardian: <T>() => [rules.maxLength<T>(LIMITS.guardian, MESSAGES.guardianMax)],
  currentPassword: <T>() => [rules.required<T>(MESSAGES.currentPasswordRequired)],
  newPassword: <T>(currentField: keyof T) => [
    ...fieldRules.password<T>("Mật khẩu mới"),
    rules.differs<T>(currentField, MESSAGES.passwordSameAsCurrent),
  ],
  question: <T>() => [
    rules.required<T>(MESSAGES.questionRequired),
    rules.maxLength<T>(LIMITS.question, MESSAGES.questionMax),
  ],
  terms: <T>() => [rules.checked<T>(MESSAGES.termsRequired)],
};

export function validateForm<T extends object>(values: T, schema: Schema<T>): FormErrors<T> {
  const errors: FormErrors<T> = {};
  for (const field of Object.keys(schema) as (keyof T)[]) {
    for (const rule of schema[field] ?? []) {
      const message = rule(values[field], values);
      if (message) {
        errors[field] = message;
        break;
      }
    }
  }
  return errors;
}
