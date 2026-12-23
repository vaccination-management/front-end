import { LIMITS, MESSAGES, rules, type Rule } from "./validation";

export const REACTION_LIMITS = { symptom: LIMITS.longText, place: 255, staff: 100 };

export const REACTION_MESSAGES = {
  shotRequired: "Vui lòng chọn mũi tiêm đã tiêm tại trung tâm",
  vaccineRequired: "Vui lòng chọn vắc xin đã tiêm",
  symptomRequired: "Kết quả triệu chứng không được để trống",
  symptomMax: `Kết quả triệu chứng tối đa ${REACTION_LIMITS.symptom} ký tự`,
  placeMax: `Địa điểm tiêm tối đa ${REACTION_LIMITS.place} ký tự`,
  staffMax: `Nhân viên phụ trách tối đa ${REACTION_LIMITS.staff} ký tự`,
};

export const reactionRules = {
  symptom: <T>(): Rule<T>[] => [
    rules.required<T>(REACTION_MESSAGES.symptomRequired),
    rules.maxLength<T>(REACTION_LIMITS.symptom, REACTION_MESSAGES.symptomMax),
  ],
  shotTime: <T>(): Rule<T>[] => [rules.notFutureDateTime<T>(MESSAGES.shotTimeNotFuture)],
  place: <T>(): Rule<T>[] => [rules.maxLength<T>(REACTION_LIMITS.place, REACTION_MESSAGES.placeMax)],
  staff: <T>(): Rule<T>[] => [rules.maxLength<T>(REACTION_LIMITS.staff, REACTION_MESSAGES.staffMax)],
};
