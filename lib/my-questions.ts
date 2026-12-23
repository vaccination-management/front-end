import { mockConsultations, type ThacMacTuVanResponse } from "./consultations";
import type { ApiResult } from "./mock-api";
import { mockCustomerDetail } from "./mock-data";
import { nowIsoDateTime } from "./validation";

export interface MyQuestionRequest {
  email: string | null;
  noiDungCauHoi: string;
}

const customerId = mockCustomerDetail.maNguoiDung ?? 0;

const answeredBefore: ThacMacTuVanResponse = {
  maCauHoi: 9,
  maNguoiDung: customerId,
  tenNguoiDung: mockCustomerDetail.hoTen,
  email: mockCustomerDetail.email ?? "",
  noiDungCauHoi: "Tiêm Gardasil 9 mũi 2 xong bao lâu thì được tiêm mũi 3?",
  ngayTao: "2026-08-21T19:40:00",
  noiDungTraLoi:
    "Lịch 3 mũi của Gardasil 9 là 0 – 2 – 6 tháng, nên mũi 3 cách mũi 1 khoảng 6 tháng (cách mũi 2 ít nhất 3 tháng). Hồ sơ của anh đã có lịch hẹn mũi 3 vào tháng 02/2027, trung tâm sẽ gửi email nhắc trước 3 ngày.",
  thoiGianTraLoi: "2026-08-22T09:15:00",
  maNhanVien: 2,
  tenNhanVien: "Trần Thị Lan",
  laCauHoiThuongGap: false,
};

export function myQuestions(): ThacMacTuVanResponse[] {
  return [...mockConsultations.filter((q) => q.maNguoiDung === customerId), answeredBefore].sort((a, b) =>
    b.ngayTao.localeCompare(a.ngayTao),
  );
}

let nextQuestionId = 30;

export async function mockAskMyQuestion(request: MyQuestionRequest): Promise<ApiResult<ThacMacTuVanResponse>> {
  await new Promise((resolve) => setTimeout(resolve, 800));
  return {
    ok: true,
    data: {
      maCauHoi: nextQuestionId++,
      maNguoiDung: customerId,
      tenNguoiDung: mockCustomerDetail.hoTen,
      email: request.email ?? mockCustomerDetail.email ?? "",
      noiDungCauHoi: request.noiDungCauHoi,
      ngayTao: `${nowIsoDateTime()}:00`,
      noiDungTraLoi: null,
      thoiGianTraLoi: null,
      maNhanVien: null,
      tenNhanVien: null,
      laCauHoiThuongGap: false,
    },
  };
}
