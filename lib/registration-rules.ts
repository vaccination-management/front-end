import { rules, type Rule } from "./validation";

export const REGISTRATION_MESSAGES = {
  customerRequired: "Vui lòng chọn khách hàng",
  dosesRequired: "Số mũi không được để trống",
  dosesRange: "Số mũi phải từ 1 đến 5",
  lotRequired: "Vắc xin có nhiều lô còn hạn, vui lòng chọn lô đã dùng",
};

export function dosesRule<T>(): Rule<T>[] {
  return [
    rules.required<T>(REGISTRATION_MESSAGES.dosesRequired),
    (value) => {
      const n = Number(value);
      return Number.isInteger(n) && n >= 1 && n <= 5 ? undefined : REGISTRATION_MESSAGES.dosesRange;
    },
  ];
}
