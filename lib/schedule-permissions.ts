import type { VaiTro } from "./types";

// Mirrors the backend: ADMIN and medical staff create and edit schedules; only ADMIN deletes them.
export function canWriteSchedules(role: VaiTro): boolean {
  return role === "ADMIN" || role === "NV_Y_TE";
}

export function canDeleteSchedules(role: VaiTro): boolean {
  return role === "ADMIN";
}
