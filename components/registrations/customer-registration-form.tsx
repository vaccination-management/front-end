"use client";

import { useSearchParams } from "next/navigation";
import type { DangKyTiemResponse, LichTiemChungResponse, VacXinResponse } from "@/lib/types";
import { RegistrationForm } from "./registration-form";

interface CustomerRegistrationFormProps {
  vaccines: VacXinResponse[];
  schedules: LichTiemChungResponse[];
  existing: DangKyTiemResponse[];
}

/** Đọc ?lich=<maLichTiem> hoặc ?vacxin=<maVacXin> để điền sẵn khi khách bấm "Đăng ký" từ trang chủ. */
export function CustomerRegistrationForm({ vaccines, schedules, existing }: CustomerRegistrationFormProps) {
  const params = useSearchParams();
  const schedule = schedules.find((s) => String(s.maLichTiem) === params.get("lich"));
  const vaccineId = schedule?.maVacXin ?? vaccines.find((v) => String(v.maVacXin) === params.get("vacxin"))?.maVacXin;
  return (
    <RegistrationForm
      key={`${vaccineId ?? ""}-${schedule?.maLichTiem ?? ""}`}
      mode="customer"
      vaccines={vaccines}
      schedules={schedules}
      existing={existing}
      initialVaccineId={vaccineId}
      initialScheduleId={schedule?.maLichTiem}
    />
  );
}
