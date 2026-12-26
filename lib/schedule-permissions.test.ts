import { describe, expect, it } from "vitest";
import { canDeleteSchedules, canWriteSchedules } from "./schedule-permissions";
import type { VaiTro } from "./types";

const ROLES: VaiTro[] = ["ADMIN", "NV_Y_TE", "NV_KHO", "NV_TAI_CHINH", "NV_HO_TRO", "NGUOI_DUNG"];

describe("schedule permissions", () => {
  it("lets admin and medical staff create and edit schedules", () => {
    expect(ROLES.filter(canWriteSchedules)).toEqual(["ADMIN", "NV_Y_TE"]);
  });

  it("keeps deleting schedules for admin only", () => {
    expect(ROLES.filter(canDeleteSchedules)).toEqual(["ADMIN"]);
  });
});
