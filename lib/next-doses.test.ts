import { describe, expect, it } from "vitest";
import { computeNextDoses } from "./next-doses";
import type { LichSuTiemKeDonResponse } from "./types";

let id = 0;
const row = (over: Partial<LichSuTiemKeDonResponse>): LichSuTiemKeDonResponse =>
  ({
    maChiTiet: ++id,
    maVacXin: 1,
    tenVacXin: "Gardasil 9",
    lieuLuong: "0,5 ml",
    loaiBanGhi: "TIEM",
    thoiGianTiem: "2026-01-01T08:00:00",
    thoiGianTiemTiepTheo: null,
    ...over,
  }) as LichSuTiemKeDonResponse;

describe("computeNextDoses", () => {
  it("plans the next dose from the latest row that has a next date", () => {
    const plans = computeNextDoses([
      row({ thoiGianTiem: "2026-01-01T08:00:00", thoiGianTiemTiepTheo: "2026-03-01T08:00:00" }),
      row({ thoiGianTiem: "2026-03-02T08:00:00", thoiGianTiemTiepTheo: "2026-09-01T08:00:00" }),
    ]);
    expect(plans).toHaveLength(1);
    expect(plans[0].thoiGianTiemDuKien).toBe("2026-09-01T08:00:00");
  });

  it("drops a plan once a later shot of that vaccine is recorded", () => {
    const plans = computeNextDoses([
      row({ loaiBanGhi: "KE_DON", thoiGianTiem: "2026-01-01T08:00:00", thoiGianTiemTiepTheo: "2026-02-01T08:00:00" }),
      row({ loaiBanGhi: "TIEM", thoiGianTiem: "2026-02-02T08:00:00" }),
    ]);
    expect(plans).toEqual([]);
  });

  it("keeps a plan when only a later prescription exists without a date", () => {
    const plans = computeNextDoses([
      row({ thoiGianTiem: "2026-01-01T08:00:00", thoiGianTiemTiepTheo: "2026-02-01T08:00:00" }),
      row({ loaiBanGhi: "KE_DON", thoiGianTiem: "2026-01-15T08:00:00" }),
    ]);
    expect(plans).toHaveLength(1);
  });

  it("plans each vaccine separately, soonest first", () => {
    const plans = computeNextDoses([
      row({ maVacXin: 1, tenVacXin: "Gardasil 9", thoiGianTiemTiepTheo: "2027-01-01T08:00:00" }),
      row({ maVacXin: 2, tenVacXin: "Engerix-B", thoiGianTiemTiepTheo: "2026-07-01T08:00:00" }),
      row({ maVacXin: 3, tenVacXin: "Varivax" }),
    ]);
    expect(plans.map((p) => p.tenVacXin)).toEqual(["Engerix-B", "Gardasil 9"]);
  });
});
