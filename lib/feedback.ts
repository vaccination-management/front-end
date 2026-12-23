import type { ApiResult } from "./mock-api";
import { rules, type Rule } from "./validation";

export interface LoaiPhanHoiResponse {
  maLoaiPhanHoi: number;
  tenPhanHoi: string;
}

export interface PhanHoiCapCaoResponse {
  maPhanHoiCapCao: number;
  maNguoiDung: number;
  tenNguoiDung: string;
  soDienThoai: string | null;
  email: string | null;
  maLoaiPhanHoi: number;
  tenLoaiPhanHoi: string;
  noiDung: string;
  ngayGui: string;
}

export interface PhanHoiSauTiemResponse {
  maPhanHoi: number;
  maNguoiDung: number;
  tenNguoiDung: string;
  soDienThoai: string | null;
  maChiTiet: number | null;
  maVacXin: number;
  tenVacXin: string;
  maLoKho: number | null;
  soLo: string | null;
  thoiGianTiem: string | null;
  diaDiemTiem: string | null;
  nhanVienPhuTrach: string | null;
  ketQuaTrieuChung: string;
  ngayGui: string;
}

export const FEEDBACK_TYPE_LIMITS = { name: 100 };

export const FEEDBACK_MESSAGES = {
  typeNameRequired: "Tên loại phản hồi không được để trống",
  typeNameMax: `Tên loại phản hồi tối đa ${FEEDBACK_TYPE_LIMITS.name} ký tự`,
  duplicateTypeName: "Tên loại phản hồi đã tồn tại",
};

export const feedbackTypeRules = {
  name: <T>(): Rule<T>[] => [
    rules.required<T>(FEEDBACK_MESSAGES.typeNameRequired),
    rules.maxLength<T>(FEEDBACK_TYPE_LIMITS.name, FEEDBACK_MESSAGES.typeNameMax),
  ],
};

export const mockFeedbackTypes: LoaiPhanHoiResponse[] = [
  { maLoaiPhanHoi: 1, tenPhanHoi: "Chất lượng dịch vụ" },
  { maLoaiPhanHoi: 2, tenPhanHoi: "Thái độ nhân viên" },
  { maLoaiPhanHoi: 3, tenPhanHoi: "Cơ sở vật chất" },
  { maLoaiPhanHoi: 4, tenPhanHoi: "Giá cả – thanh toán" },
  { maLoaiPhanHoi: 5, tenPhanHoi: "Khác" },
];

export const mockPostVaccinationFeedbacks: PhanHoiSauTiemResponse[] = [
  {
    maPhanHoi: 27,
    maNguoiDung: 15,
    tenNguoiDung: "Nguyễn Văn An",
    soDienThoai: "0901234567",
    maChiTiet: 51,
    maVacXin: 3,
    tenVacXin: "Vaxigrip Tetra",
    maLoKho: 12,
    soLo: "VT2611A",
    thoiGianTiem: "2026-10-05T08:30:00",
    diaDiemTiem: "Phòng tiêm số 1 – Tầng 2",
    nhanVienPhuTrach: "Trần Thị Lan",
    ketQuaTrieuChung: "Đau nhức tay tiêm khoảng 1 ngày, sốt nhẹ 37,8°C buổi tối, sáng hôm sau đã hết.",
    ngayGui: "2026-12-20T20:15:00",
  },
  {
    maPhanHoi: 26,
    maNguoiDung: 58,
    tenNguoiDung: "Trịnh Thu Hà",
    soDienThoai: "0909556677",
    maChiTiet: null,
    maVacXin: 3,
    tenVacXin: "Vaxigrip Tetra",
    maLoKho: 12,
    soLo: "VT2611A",
    thoiGianTiem: "2026-12-18T09:00:00",
    diaDiemTiem: "Phòng tiêm số 1 – Tầng 2",
    nhanVienPhuTrach: "Trần Thị Lan",
    ketQuaTrieuChung: "Mệt mỏi, đau đầu nhẹ trong ngày đầu; huyết áp ổn định.",
    ngayGui: "2026-12-19T08:40:00",
  },
  {
    maPhanHoi: 25,
    maNguoiDung: 44,
    tenNguoiDung: "Lê Hoàng Yến",
    soDienThoai: "0987300118",
    maChiTiet: 49,
    maVacXin: 7,
    tenVacXin: "Hexaxim",
    maLoKho: 11,
    soLo: "HX2509",
    thoiGianTiem: "2026-02-03T09:00:00",
    diaDiemTiem: "Phòng tiêm số 1 – Tầng 2",
    nhanVienPhuTrach: "Trần Thị Lan",
    ketQuaTrieuChung: "Bé quấy khóc nhiều, sưng đỏ chỗ tiêm đường kính khoảng 3 cm, sốt 38,5°C, đã cho uống hạ sốt.",
    ngayGui: "2026-12-17T22:05:00",
  },
  {
    maPhanHoi: 24,
    maNguoiDung: 22,
    tenNguoiDung: "Phạm Thị Bích Ngọc",
    soDienThoai: "0912556210",
    maChiTiet: null,
    maVacXin: 11,
    tenVacXin: "Gardasil 9",
    maLoKho: 9,
    soLo: "GD9-2604",
    thoiGianTiem: "2026-12-16T10:00:00",
    diaDiemTiem: "Phòng tiêm số 2 – Tầng 2",
    nhanVienPhuTrach: "Nguyễn Văn Minh",
    ketQuaTrieuChung: "Chóng mặt nhẹ khoảng 10 phút sau tiêm, đã nằm nghỉ tại phòng theo dõi và ổn.",
    ngayGui: "2026-12-16T15:30:00",
  },
  {
    maPhanHoi: 21,
    maNguoiDung: 61,
    tenNguoiDung: "Hoàng Gia Bảo",
    soDienThoai: "0938112233",
    maChiTiet: null,
    maVacXin: 23,
    tenVacXin: "MMR II",
    maLoKho: null,
    soLo: null,
    thoiGianTiem: "2026-11-30T08:00:00",
    diaDiemTiem: "Trạm y tế Phường 5 (tiêm nơi khác)",
    nhanVienPhuTrach: null,
    ketQuaTrieuChung: "Phát ban nhẹ ở lưng sau 7 ngày, không sốt.",
    ngayGui: "2026-12-08T09:10:00",
  },
  {
    maPhanHoi: 18,
    maNguoiDung: 15,
    tenNguoiDung: "Nguyễn Văn An",
    soDienThoai: "0901234567",
    maChiTiet: 44,
    maVacXin: 11,
    tenVacXin: "Gardasil 9",
    maLoKho: 9,
    soLo: "GD9-2604",
    thoiGianTiem: "2026-08-20T09:00:00",
    diaDiemTiem: "Phòng tiêm số 2 – Tầng 2",
    nhanVienPhuTrach: "Nguyễn Văn Minh",
    ketQuaTrieuChung: "Đau nhẹ tại chỗ tiêm, không ảnh hưởng sinh hoạt.",
    ngayGui: "2026-08-21T07:45:00",
  },
];

const typeName = (id: number) => mockFeedbackTypes.find((t) => t.maLoaiPhanHoi === id)!.tenPhanHoi;

export const mockDirectorFeedbacks: PhanHoiCapCaoResponse[] = [
  {
    maPhanHoiCapCao: 12,
    maNguoiDung: 58,
    tenNguoiDung: "Trịnh Thu Hà",
    soDienThoai: "0909556677",
    email: "ha.trinh@email.local",
    maLoaiPhanHoi: 3,
    tenLoaiPhanHoi: typeName(3),
    noiDung: "Khu vực chờ tiêm buổi sáng khá đông, thiếu ghế cho người lớn tuổi. Mong trung tâm bố trí thêm ghế và quạt.",
    ngayGui: "2026-12-20T11:20:00",
  },
  {
    maPhanHoiCapCao: 11,
    maNguoiDung: 15,
    tenNguoiDung: "Nguyễn Văn An",
    soDienThoai: "0901234567",
    email: "an.nguyen@email.local",
    maLoaiPhanHoi: 2,
    tenLoaiPhanHoi: typeName(2),
    noiDung: "Chị Lan ở phòng tiêm số 1 tư vấn rất kỹ và nhẹ nhàng. Xin gửi lời cảm ơn.",
    ngayGui: "2026-12-12T16:00:00",
  },
  {
    maPhanHoiCapCao: 10,
    maNguoiDung: 22,
    tenNguoiDung: "Phạm Thị Bích Ngọc",
    soDienThoai: "0912556210",
    email: "ngoc.pham@email.local",
    maLoaiPhanHoi: 1,
    tenLoaiPhanHoi: typeName(1),
    noiDung: "Email nhắc lịch đến đúng hẹn nhưng chưa ghi rõ phòng tiêm, mong bổ sung địa điểm vào email.",
    ngayGui: "2026-12-05T09:35:00",
  },
  {
    maPhanHoiCapCao: 9,
    maNguoiDung: 80,
    tenNguoiDung: "Lý Minh Quang",
    soDienThoai: "0918223344",
    email: "quang.ly@email.local",
    maLoaiPhanHoi: 4,
    tenLoaiPhanHoi: typeName(4),
    noiDung: "Đề nghị trung tâm hỗ trợ thanh toán bằng ví điện tử tại quầy thu ngân.",
    ngayGui: "2026-11-27T14:10:00",
  },
];

const wait = (ms = 600) => new Promise((resolve) => setTimeout(resolve, ms));
let nextTypeId = 6;

export async function mockSaveFeedbackType(
  tenPhanHoi: string,
  existing: LoaiPhanHoiResponse | null,
  types: LoaiPhanHoiResponse[],
): Promise<ApiResult<LoaiPhanHoiResponse>> {
  await wait();
  const path = existing ? `/api/v1/feedback-types/${existing.maLoaiPhanHoi}` : "/api/v1/feedback-types";
  if (
    types.some(
      (t) => t.maLoaiPhanHoi !== existing?.maLoaiPhanHoi && t.tenPhanHoi.toLowerCase() === tenPhanHoi.toLowerCase(),
    )
  )
    return {
      ok: false,
      error: {
        timestamp: new Date().toISOString(),
        status: 409,
        error: "Conflict",
        message: FEEDBACK_MESSAGES.duplicateTypeName,
        path,
      },
    };
  return { ok: true, data: { maLoaiPhanHoi: existing?.maLoaiPhanHoi ?? nextTypeId++, tenPhanHoi } };
}

export async function mockDeleteFeedbackType(type: LoaiPhanHoiResponse): Promise<ApiResult<null>> {
  await wait();
  void type;
  return { ok: true, data: null };
}
