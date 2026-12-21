import { mockCustomerDetail } from "./mock-data";
import type { TaiKhoanChiTietResponse } from "./types";

export type MockSessionMode = "guest" | "customer";

export const MOCK_SESSION_MODE: MockSessionMode = "guest";

export function getMockSession(mode: MockSessionMode = MOCK_SESSION_MODE): TaiKhoanChiTietResponse | null {
  return mode === "customer" ? mockCustomerDetail : null;
}
