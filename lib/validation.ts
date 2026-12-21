export type Rule<T> = (value: unknown, values: T) => string | undefined;
export type Schema<T> = Partial<{ [K in keyof T]: Rule<T>[] }>;
export type FormErrors<T> = Partial<Record<keyof T, string>>;

export const PATTERNS = {
  username: /^[a-zA-Z0-9._]{4,50}$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^0\d{9}$/,
  cmnd: /^(\d{9}|\d{12})$/,
};

export const LIMITS = {
  email: 100,
  passwordMin: 6,
  passwordMax: 100,
  fullName: 100,
  address: 255,
  guardian: 100,
  place: 255,
  recommendedAge: 100,
  note: 500,
  description: 500,
  lotNumber: 50,
  longText: 1000,
  dose: 100,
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
  vaccineRequired: "Vắc xin không được để trống",
  scheduleTimeRequired: "Thời gian tiêm không được để trống",
  scheduleTimeFuture: "Thời gian tiêm phải ở tương lai",
  placeRequired: "Địa điểm không được để trống",
  placeMax: `Địa điểm tối đa ${LIMITS.place} ký tự`,
  plannedQuantityRequired: "Số lượng dự kiến không được để trống",
  plannedQuantityPositive: "Số lượng dự kiến phải lớn hơn 0",
  recommendedAgeMax: `Độ tuổi khuyến nghị tối đa ${LIMITS.recommendedAge} ký tự`,
  noteMax: `Ghi chú tối đa ${LIMITS.note} ký tự`,
  roleRequired: "Vai trò không được để trống",
  cmndRequired: "CMND/CCCD không được để trống",
  cmndFormat: "CMND/CCCD phải gồm 9 hoặc 12 chữ số",
  residenceRequired: "Nơi ở không được để trống",
  residenceMax: `Nơi ở tối đa ${LIMITS.address} ký tự`,
  descriptionMax: `Mô tả tối đa ${LIMITS.description} ký tự`,
  lotNumberRequired: "Số lô không được để trống",
  lotNumberMax: `Số lô tối đa ${LIMITS.lotNumber} ký tự`,
  receivedDateNotFuture: "Ngày nhận không được ở tương lai",
  expiryRequired: "Hạn sử dụng không được để trống",
  expiryTooSoon: "Không thể nhập lô vắc xin đã hoặc sắp hết hạn trong hôm nay",
  stockQuantityRequired: "Số lượng không được để trống",
  stockQuantityPositive: "Số lượng phải lớn hơn 0",
  exportQuantityPositive: "Số lượng xuất phải lớn hơn 0",
  importPriceRequired: "Đơn giá nhập không được để trống",
  lotRequired: "Vui lòng chọn lô vắc xin cần xuất",
  exportExceedsStock: (remaining: number) => `Số lượng vắc xin trong lô không đủ (còn ${remaining})`,
  recordDateRequired: "Ngày lập không được để trống",
  recordDateNotFuture: "Ngày lập không được ở tương lai",
  recordNoteMax: `Ghi chú tối đa ${LIMITS.longText} ký tự`,
  customerRequired: "Mã khách hàng không được để trống",
  shotTimeRequired: "Thời gian tiêm không được để trống",
  shotTimeNotFuture: "Thời gian tiêm không được ở tương lai",
  doseMax: `Liều lượng tối đa ${LIMITS.dose} ký tự`,
  reactionMax: `Phản ứng sau tiêm tối đa ${LIMITS.longText} ký tự`,
  prescribedAtRequired: "Thời gian kê đơn không được để trống",
  prescribedAtNotFuture: "Thời gian kê đơn không được ở tương lai",
  nextDoseRequired: "Thời gian tiêm tiếp theo không được để trống",
  nextDoseFuture: "Thời gian tiêm tiếp theo phải ở tương lai",
  nextDoseAfterShot: "Thời gian tiêm tiếp theo phải sau thời gian tiêm",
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

export function nowIsoDateTime(): string {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${todayIsoDate()}T${hours}:${minutes}`;
}

export function nextHourIsoDateTime(): string {
  const date = new Date();
  date.setHours(date.getHours() + 1, 0, 0, 0);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}T${hours}:00`;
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
  positiveInteger:
    <T>(message: string): Rule<T> =>
    (value) => {
      const text = asText(value).trim();
      return !text || (/^\d+$/.test(text) && Number(text) > 0) ? undefined : message;
    },
  minNumber:
    <T>(min: (values: T) => number | null, message: (min: number) => string): Rule<T> =>
    (value, values) => {
      const limit = min(values);
      const text = asText(value).trim();
      return !text || limit == null || Number(text) >= limit ? undefined : message(limit);
    },
  maxNumber:
    <T>(max: (values: T) => number | null, message: (max: number) => string): Rule<T> =>
    (value, values) => {
      const limit = max(values);
      const text = asText(value).trim();
      return !text || limit == null || Number(text) <= limit ? undefined : message(limit);
    },
  futureDateTime:
    <T>(message: string): Rule<T> =>
    (value) => {
      const text = asText(value);
      return !text || text > nowIsoDateTime() ? undefined : message;
    },
  notFutureDate:
    <T>(message: string): Rule<T> =>
    (value) => {
      const text = asText(value);
      return !text || text <= todayIsoDate() ? undefined : message;
    },
  notFutureDateTime:
    <T>(message: string): Rule<T> =>
    (value) => {
      const text = asText(value);
      return !text || text <= nowIsoDateTime() ? undefined : message;
    },
  after:
    <T>(field: keyof T, message: string): Rule<T> =>
    (value, values) => {
      const text = asText(value);
      const other = asText(values[field]);
      return !text || !other || text > other ? undefined : message;
    },
  afterToday:
    <T>(message: string): Rule<T> =>
    (value) => {
      const text = asText(value);
      return !text || text > todayIsoDate() ? undefined : message;
    },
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
  optionalEmail: <T>() => [
    rules.pattern<T>(PATTERNS.email, MESSAGES.emailFormat),
    rules.maxLength<T>(LIMITS.email, MESSAGES.emailMax),
  ],
  vaccine: <T>() => [rules.required<T>(MESSAGES.vaccineRequired)],
  scheduleTime: <T>() => [
    rules.required<T>(MESSAGES.scheduleTimeRequired),
    rules.futureDateTime<T>(MESSAGES.scheduleTimeFuture),
  ],
  place: <T>() => [rules.required<T>(MESSAGES.placeRequired), rules.maxLength<T>(LIMITS.place, MESSAGES.placeMax)],
  plannedQuantity: <T>() => [
    rules.required<T>(MESSAGES.plannedQuantityRequired),
    rules.positiveInteger<T>(MESSAGES.plannedQuantityPositive),
  ],
  recommendedAge: <T>() => [rules.maxLength<T>(LIMITS.recommendedAge, MESSAGES.recommendedAgeMax)],
  note: <T>() => [rules.maxLength<T>(LIMITS.note, MESSAGES.noteMax)],
  role: <T>() => [rules.required<T>(MESSAGES.roleRequired)],
  cmnd: <T>() => [rules.required<T>(MESSAGES.cmndRequired), rules.pattern<T>(PATTERNS.cmnd, MESSAGES.cmndFormat)],
  residence: <T>() => [
    rules.required<T>(MESSAGES.residenceRequired),
    rules.maxLength<T>(LIMITS.address, MESSAGES.residenceMax),
  ],
  description: <T>() => [rules.maxLength<T>(LIMITS.description, MESSAGES.descriptionMax)],
  lotNumber: <T>() => [
    rules.required<T>(MESSAGES.lotNumberRequired),
    rules.maxLength<T>(LIMITS.lotNumber, MESSAGES.lotNumberMax),
  ],
  receivedDate: <T>() => [rules.notFutureDate<T>(MESSAGES.receivedDateNotFuture)],
  expiryDate: <T>() => [rules.required<T>(MESSAGES.expiryRequired), rules.afterToday<T>(MESSAGES.expiryTooSoon)],
  lotExpiryDate: <T>() => [rules.required<T>(MESSAGES.expiryRequired)],
  stockQuantity: <T>() => [
    rules.required<T>(MESSAGES.stockQuantityRequired),
    rules.positiveInteger<T>(MESSAGES.stockQuantityPositive),
  ],
  importPrice: <T>() => [rules.required<T>(MESSAGES.importPriceRequired)],
  lot: <T>() => [rules.required<T>(MESSAGES.lotRequired)],
  recordDate: <T>() => [
    rules.required<T>(MESSAGES.recordDateRequired),
    rules.notFutureDate<T>(MESSAGES.recordDateNotFuture),
  ],
  customer: <T>() => [rules.required<T>(MESSAGES.customerRequired)],
  prescribedAt: <T>() => [
    rules.required<T>(MESSAGES.prescribedAtRequired),
    rules.notFutureDateTime<T>(MESSAGES.prescribedAtNotFuture),
  ],
  nextDoseRequired: <T>(shotField: keyof T) => [
    rules.required<T>(MESSAGES.nextDoseRequired),
    rules.after<T>(shotField, MESSAGES.nextDoseAfterShot),
  ],
  recordNote: <T>() => [rules.maxLength<T>(LIMITS.longText, MESSAGES.recordNoteMax)],
  shotTime: <T>() => [
    rules.required<T>(MESSAGES.shotTimeRequired),
    rules.notFutureDateTime<T>(MESSAGES.shotTimeNotFuture),
  ],
  dose: <T>() => [rules.maxLength<T>(LIMITS.dose, MESSAGES.doseMax)],
  reaction: <T>() => [rules.maxLength<T>(LIMITS.longText, MESSAGES.reactionMax)],
  nextDoseAfter: <T>(shotField: keyof T) => [rules.after<T>(shotField, MESSAGES.nextDoseAfterShot)],
  prescriptionTime: <T>() => [
    rules.required<T>(MESSAGES.nextDoseRequired),
    rules.futureDateTime<T>(MESSAGES.nextDoseFuture),
  ],
  exportQuantity: <T>(remaining: (values: T) => number | null) => [
    rules.required<T>(MESSAGES.stockQuantityRequired),
    rules.positiveInteger<T>(MESSAGES.exportQuantityPositive),
    rules.maxNumber<T>(remaining, MESSAGES.exportExceedsStock),
  ],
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
