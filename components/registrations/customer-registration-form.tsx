"use client";

import { useSearchParams } from "next/navigation";
import { mockSchedules } from "@/lib/mock-data";
import type { DangKyTiemResponse, VacXinResponse } from "@/lib/types";
import { RegistrationForm } from "./registration-form";

interface CustomerRegistrationFormProps {
  selfCustomerId: number;
  vaccines: VacXinResponse[];
  existing: DangKyTiemResponse[];
}

/** Đọc ?lich=<maLichTiem> hoặc ?vacxin=<maVacXin> để điền sẵn khi khách bấm "Đăng ký" từ trang chủ. */
export function CustomerRegistrationForm({ selfCustomerId, vaccines, existing }: CustomerRegistrationFormProps) {
  const params = useSearchParams();
  const schedule = mockSchedules.find((s) => String(s.maLichTiem) === params.get("lich"));
  const vaccineId = schedule?.maVacXin ?? vaccines.find((v) => String(v.maVacXin) === params.get("vacxin"))?.maVacXin;
  return (
    <RegistrationForm
      key={`${vaccineId ?? ""}-${schedule?.maLichTiem ?? ""}`}
      mode="customer"
      selfCustomerId={selfCustomerId}
      vaccines={vaccines}
      existing={existing}
      initialVaccineId={vaccineId}
      initialScheduleId={schedule?.maLichTiem}
    />
  );
}
