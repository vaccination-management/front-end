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

export function historyParams() {
  return mockMedicalRecords.flatMap((r) =>
    (mockRecordHistories[r.maHoSo] ?? []).map((h) => ({ id: String(r.maHoSo), historyId: String(h.maChiTiet) })),
  );
}

export function findHistory(id: string, historyId: string) {
  const data = findMedicalRecord(id);
  const history = data?.histories.find((h) => String(h.maChiTiet) === historyId);
  return data && history ? { ...data, history } : null;
}
