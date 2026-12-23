import { connection } from "next/server";
import type { GiaoDichKhachHangResponse } from "@/lib/customer-transactions";
import type { ThacMacTuVanResponse } from "@/lib/consultations";
import type { LoaiPhanHoiResponse, PhanHoiCapCaoResponse, PhanHoiSauTiemResponse } from "@/lib/feedback";
import type { NhacLichTiemResponse } from "@/lib/reminders";
import type {
  DangKyTiemResponse,
  HoSoBenhAnResponse,
  LichSuTiemKeDonResponse,
  LichTiemChungResponse,
  MuiTiemDuKienResponse,
  VacXinResponse,
} from "@/lib/types";
import { apiGet, apiGetAll, apiGetOrNull } from "./server";

const byNewest = <T>(key: (item: T) => string) => (a: T, b: T) => key(b).localeCompare(key(a));

export const getMyNextDoses = () => apiGet<MuiTiemDuKienResponse[]>("/vaccination-histories/me/next-doses");

export const getMyMedicalRecord = () => apiGetOrNull<HoSoBenhAnResponse>("/medical-records/me");

export async function getMyHistories(record: HoSoBenhAnResponse | null): Promise<LichSuTiemKeDonResponse[]> {
  if (!record) return [];
  const rows = await apiGetAll<LichSuTiemKeDonResponse>(`/medical-records/${record.maHoSo}/histories`);
  return rows.sort(byNewest((h) => h.thoiGianTiem));
}

export async function getMyShots(): Promise<LichSuTiemKeDonResponse[]> {
  const histories = await getMyHistories(await getMyMedicalRecord());
  return histories.filter((h) => h.loaiBanGhi === "TIEM");
}

export const getMyRegistrations = async () =>
  (await apiGetAll<DangKyTiemResponse>("/registrations/me")).sort(byNewest((r) => r.ngayDangKy));

export const getVaccines = () => apiGetAll<VacXinResponse>("/vaccines");

export async function getUpcomingSchedules(): Promise<LichTiemChungResponse[]> {
  await connection();
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  return apiGetAll<LichTiemChungResponse>("/vaccination-schedules", { tuNgay: today });
}

export const getMyReactions = async () =>
  (await apiGetAll<PhanHoiSauTiemResponse>("/post-vaccination-feedbacks/me")).sort(byNewest((r) => r.ngayGui));

export const getMyDirectorFeedbacks = async () =>
  (await apiGetAll<PhanHoiCapCaoResponse>("/feedbacks/me")).sort(byNewest((f) => f.ngayGui));

export const getFeedbackTypes = () => apiGetAll<LoaiPhanHoiResponse>("/feedback-types");

export const getMyQuestions = async () =>
  (await apiGetAll<ThacMacTuVanResponse>("/consultations/me")).sort(byNewest((q) => q.ngayTao));

export const getMyTransactions = async () =>
  (await apiGetAll<GiaoDichKhachHangResponse>("/customer-transactions/me")).sort(byNewest((t) => t.ngayGiaoDich));

export const getMyReminders = async () =>
  (await apiGetAll<NhacLichTiemResponse>("/reminders/me")).sort(byNewest((r) => r.thoiGianGui));
