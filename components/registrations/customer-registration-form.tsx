"use client";

import { useSearchParams } from "next/navigation";
import type { LichTiemChungResponse, VacXinResponse } from "@/lib/types";
import { RegistrationForm } from "./registration-form";

interface CustomerRegistrationFormProps {
  vaccines: VacXinResponse[];
  schedules: LichTiemChungResponse[];
}

/** Đọc ?lich=<maLichTiem> hoặc ?vacxin=<maVacXin> để điền sẵn khi khách bấm "Đăng ký" từ trang chủ. */
export function CustomerRegistrationForm({ vaccines, schedules }: CustomerRegistrationFormProps) {
  const params = useSearchParams();
  const schedule = schedules.find((s) => String(s.maLichTiem) === params.get("lich"));
  const vaccineId = schedule?.maVacXin ?? vaccines.find((v) => String(v.maVacXin) === params.get("vacxin"))?.maVacXin;
  return (
    <RegistrationForm
      key={`${vaccineId ?? ""}-${schedule?.maLichTiem ?? ""}`}
      mode="customer"
      vaccines={vaccines}
      schedules={schedules}
      initialVaccineId={vaccineId}
      initialScheduleId={schedule?.maLichTiem}
    />
  );
}
