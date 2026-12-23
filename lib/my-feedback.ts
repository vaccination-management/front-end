import { rules, type Rule } from "./validation";

export const MY_FEEDBACK_LIMITS = { content: 2000 };

export const MY_FEEDBACK_MESSAGES = {
  typeRequired: "Loại phản hồi không được để trống",
  contentRequired: "Nội dung không được để trống",
  contentMax: `Nội dung tối đa ${MY_FEEDBACK_LIMITS.content} ký tự`,
};

export const myFeedbackRules = {
  type: <T>(): Rule<T>[] => [rules.required<T>(MY_FEEDBACK_MESSAGES.typeRequired)],
  content: <T>(): Rule<T>[] => [
    rules.required<T>(MY_FEEDBACK_MESSAGES.contentRequired),
    rules.maxLength<T>(MY_FEEDBACK_LIMITS.content, MY_FEEDBACK_MESSAGES.contentMax),
  ],
};
