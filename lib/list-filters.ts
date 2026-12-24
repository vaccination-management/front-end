import { ACCOUNT_STATUS, REGISTRATION_STATUS } from "./format";
import { SEND_STATUS, type TrangThaiGui } from "./reminders";
import type { TrangThaiDangKy, TrangThaiTaiKhoan } from "./types";

export interface RegistrationFilters extends Record<string, string> {
  keyword: string;
  trangThai: TrangThaiDangKy | "";
  maVacXin: string;
  tuNgay: string;
  denNgay: string;
}

export const emptyRegistrationFilters: RegistrationFilters = {
  keyword: "",
  trangThai: "",
  maVacXin: "",
  tuNgay: "",
  denNgay: "",
};

export const REGISTRATION_STATUSES = Object.keys(REGISTRATION_STATUS) as TrangThaiDangKy[];

export interface KeywordFilters extends Record<string, string> {
  keyword: string;
}

export const emptyKeywordFilters: KeywordFilters = { keyword: "" };

export interface TransactionFilters extends Record<string, string> {
  keyword: string;
  maVacXin: string;
  tuNgay: string;
  denNgay: string;
}

export const emptyTransactionFilters: TransactionFilters = { keyword: "", maVacXin: "", tuNgay: "", denNgay: "" };

export interface MedicalRecordFilters extends Record<string, string> {
  maNguoiDung: string;
  keyword: string;
}

export const emptyMedicalRecordFilters: MedicalRecordFilters = { maNguoiDung: "", keyword: "" };

export interface ScheduleFilters extends Record<string, string> {
  keyword: string;
  maVacXin: string;
  diaDiem: string;
  tuNgay: string;
  denNgay: string;
}

export const emptyScheduleFilters: ScheduleFilters = { keyword: "", maVacXin: "", diaDiem: "", tuNgay: "", denNgay: "" };

export interface ReminderFilters extends Record<string, string> {
  keyword: string;
  trangThaiGui: TrangThaiGui | "";
  nguon: "" | "tu-dong" | "nhan-vien";
  tuNgay: string;
  denNgay: string;
}

export const emptyReminderFilters: ReminderFilters = { keyword: "", trangThaiGui: "", nguon: "", tuNgay: "", denNgay: "" };

export const REMINDER_STATUSES = Object.keys(SEND_STATUS) as TrangThaiGui[];

export const REMINDER_SOURCES = ["tu-dong", "nhan-vien"] as const;

export interface ConsultationFilters extends Record<string, string> {
  keyword: string;
  daTraLoi: "" | "chua" | "da";
  faq: "" | "co" | "khong";
  tuNgay: string;
  denNgay: string;
}

export const emptyConsultationFilters: ConsultationFilters = { keyword: "", daTraLoi: "", faq: "", tuNgay: "", denNgay: "" };

export interface EpidemicFilters extends Record<string, string> {
  keyword: string;
  diaChi: string;
  maVacXinPhong: string;
  tuNgay: string;
  denNgay: string;
}

export const emptyEpidemicFilters: EpidemicFilters = { keyword: "", diaChi: "", maVacXinPhong: "", tuNgay: "", denNgay: "" };

export interface AccountFilters extends Record<string, string> {
  keyword: string;
  vaiTro: string;
  trangThai: TrangThaiTaiKhoan | "";
}

export const emptyAccountFilters: AccountFilters = { keyword: "", vaiTro: "", trangThai: "" };

export const ACCOUNT_STATUSES = Object.keys(ACCOUNT_STATUS) as TrangThaiTaiKhoan[];

export interface PostFeedbackFilters extends Record<string, string> {
  keyword: string;
  maVacXin: string;
  maLoKho: string;
  tuNgay: string;
  denNgay: string;
}

export const emptyPostFeedbackFilters: PostFeedbackFilters = { keyword: "", maVacXin: "", maLoKho: "", tuNgay: "", denNgay: "" };

/** `tab` keeps the director tab selected in the URL while its filters change. */
export interface DirectorFeedbackFilters extends Record<string, string> {
  tab: "director";
  keyword: string;
  maLoaiPhanHoi: string;
  tuNgay: string;
  denNgay: string;
}

export const emptyDirectorFeedbackFilters: DirectorFeedbackFilters = {
  tab: "director",
  keyword: "",
  maLoaiPhanHoi: "",
  tuNgay: "",
  denNgay: "",
};

export const FEEDBACK_TABS = ["director", "types"] as const;

/** Days of post-vaccination feedback used to list lots and flag the most-reported one. */
export const LOT_WINDOW_DAYS = 90;

export const PAGE_SIZES = [10, 20, 50, 100];

/** Rows per page when the URL has no `size`; the pagination drops `size` from the URL for this value. */
export const DEFAULT_PAGE_SIZE = 10;

export interface SupplierTransactionFilters extends Record<string, string> {
  keyword: string;
  maNhaCungCap: string;
  maVacXin: string;
  tuNgay: string;
  denNgay: string;
}

export const emptySupplierTransactionFilters: SupplierTransactionFilters = {
  keyword: "",
  maNhaCungCap: "",
  maVacXin: "",
  tuNgay: "",
  denNgay: "",
};
