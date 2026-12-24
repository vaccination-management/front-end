import type { LichSuTiemKeDonResponse } from "./types";

export interface PlannedDose {
  maChiTiet: number;
  maVacXin: number;
  tenVacXin: string;
  lieuLuong: string | null;
  loaiBanGhi: "TIEM" | "KE_DON";
  thoiGianTiemDuKien: string;
}

export function computeNextDoses(histories: LichSuTiemKeDonResponse[]): PlannedDose[] {
  const byVaccine = new Map<number, LichSuTiemKeDonResponse[]>();
  for (const h of histories) byVaccine.set(h.maVacXin, [...(byVaccine.get(h.maVacXin) ?? []), h]);
  const plans: PlannedDose[] = [];
  for (const rows of byVaccine.values()) {
    const planned = rows
      .filter((r) => r.thoiGianTiemTiepTheo)
      .sort((a, b) => b.thoiGianTiem.localeCompare(a.thoiGianTiem))[0];
    if (!planned) continue;
    const doneAfter = rows.some((r) => r.loaiBanGhi === "TIEM" && r.thoiGianTiem > planned.thoiGianTiem);
    if (doneAfter) continue;
    plans.push({
      maChiTiet: planned.maChiTiet,
      maVacXin: planned.maVacXin,
      tenVacXin: planned.tenVacXin,
      lieuLuong: planned.lieuLuong,
      loaiBanGhi: planned.loaiBanGhi,
      thoiGianTiemDuKien: planned.thoiGianTiemTiepTheo!,
    });
  }
  return plans.sort((a, b) => a.thoiGianTiemDuKien.localeCompare(b.thoiGianTiemDuKien));
}
