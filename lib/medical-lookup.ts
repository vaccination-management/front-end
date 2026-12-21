import { mockMedicalRecords, mockPatients, mockRecordHistories } from "./mock-medical";

export function medicalRecordParams() {
  return mockMedicalRecords.map((r) => ({ id: String(r.maHoSo) }));
}

export function findMedicalRecord(id: string) {
  const record = mockMedicalRecords.find((r) => String(r.maHoSo) === id);
  if (!record) return null;
  return {
    record,
    patient: mockPatients.find((p) => p.maNguoiDung === record.maNguoiDung) ?? null,
    histories: mockRecordHistories[record.maHoSo] ?? [],
  };
}
