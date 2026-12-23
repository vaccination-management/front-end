import { mockCustomerDetail } from "./mock-data";
import { mockReminders, type NhacLichTiemResponse } from "./reminders";

const customerId = mockCustomerDetail.maNguoiDung ?? 0;

export function myReminders(): NhacLichTiemResponse[] {
  return mockReminders
    .filter((r) => r.maNguoiDung === customerId)
    .sort((a, b) => b.thoiGianGui.localeCompare(a.thoiGianGui));
}
