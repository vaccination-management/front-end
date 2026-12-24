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
