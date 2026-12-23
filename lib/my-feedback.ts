import { mockDirectorFeedbacks, mockFeedbackTypes, type LoaiPhanHoiResponse, type PhanHoiCapCaoResponse } from "./feedback";
import type { ApiResult } from "./mock-api";
import { mockCustomerDetail } from "./mock-data";
import { nowIsoDateTime, rules, type Rule } from "./validation";

export interface PhanHoiCapCaoRequest {
  maLoaiPhanHoi: number;
  noiDung: string;
}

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

const customerId = mockCustomerDetail.maNguoiDung ?? 0;

export function myDirectorFeedbacks(): PhanHoiCapCaoResponse[] {
  return mockDirectorFeedbacks
    .filter((f) => f.maNguoiDung === customerId)
    .sort((a, b) => b.ngayGui.localeCompare(a.ngayGui));
}

export const feedbackTypes: LoaiPhanHoiResponse[] = mockFeedbackTypes;

let nextFeedbackId = 20;

export async function mockSubmitDirectorFeedback(
  request: PhanHoiCapCaoRequest,
): Promise<ApiResult<PhanHoiCapCaoResponse>> {
  await new Promise((resolve) => setTimeout(resolve, 800));
  const type = feedbackTypes.find((t) => t.maLoaiPhanHoi === request.maLoaiPhanHoi);
  if (!type)
    return {
      ok: false,
      error: {
        timestamp: new Date().toISOString(),
        status: 404,
        error: "Not Found",
        message: `Không tìm thấy loại phản hồi với id ${request.maLoaiPhanHoi}`,
        path: "/api/v1/feedbacks",
      },
    };
  return {
    ok: true,
    data: {
      maPhanHoiCapCao: nextFeedbackId++,
      maNguoiDung: customerId,
      tenNguoiDung: mockCustomerDetail.hoTen ?? "",
      soDienThoai: mockCustomerDetail.soDienThoai,
      email: mockCustomerDetail.email,
      maLoaiPhanHoi: type.maLoaiPhanHoi,
      tenLoaiPhanHoi: type.tenPhanHoi,
      noiDung: request.noiDung,
      ngayGui: `${nowIsoDateTime()}:00`,
    },
  };
}
