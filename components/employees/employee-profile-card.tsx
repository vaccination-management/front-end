import { Card } from "@/components/ui/card";
import { compactFieldClass, FieldRow, TextAreaField, TextField } from "@/components/ui/form-field";
import { fieldRules, LIMITS, type FormErrors, type Schema } from "@/lib/validation";

export interface EmployeeProfileValues {
  hoTen: string;
  cmnd: string;
  diaChi: string;
  moTa: string;
}

export const employeeProfileSchema: Schema<EmployeeProfileValues> = {
  hoTen: fieldRules.fullName(),
  cmnd: fieldRules.cmnd(),
  diaChi: fieldRules.residence(),
  moTa: fieldRules.description(),
};

interface EmployeeProfileCardProps {
  values: EmployeeProfileValues;
  errors: FormErrors<EmployeeProfileValues>;
  fieldId: (field: keyof EmployeeProfileValues) => string;
  onChange: (field: keyof EmployeeProfileValues, value: string) => void;
}

export function EmployeeProfileCard({ values, errors, fieldId, onChange }: EmployeeProfileCardProps) {
  return (
    <Card title="Thông tin nhân viên" description="Hồ sơ nhân viên theo giấy tờ tùy thân.">
      <div className="space-y-4 p-5">
        <FieldRow>
          <div className="w-full sm:min-w-72 sm:flex-1">
            <TextField
              id={fieldId("hoTen")}
              label="Họ và tên"
              required
              icon="user"
              maxLength={LIMITS.fullName}
              placeholder="vd: Trần Thị Lan"
              value={values.hoTen}
              onChange={(e) => onChange("hoTen", e.target.value)}
              error={errors.hoTen}
            />
          </div>
          <div className={compactFieldClass}>
            <TextField
              id={fieldId("cmnd")}
              label="CMND/CCCD"
              required
              digitsOnly
              maxLength={12}
              placeholder="9 hoặc 12 chữ số"
              value={values.cmnd}
              onChange={(e) => onChange("cmnd", e.target.value)}
              error={errors.cmnd}
            />
          </div>
        </FieldRow>
        <TextField
          id={fieldId("diaChi")}
          label="Nơi ở"
          required
          icon="mapPin"
          maxLength={LIMITS.address}
          placeholder="Số nhà, đường, phường/xã, tỉnh/thành"
          value={values.diaChi}
          onChange={(e) => onChange("diaChi", e.target.value)}
          error={errors.diaChi}
        />
        <TextAreaField
          id={fieldId("moTa")}
          label="Mô tả"
          rows={4}
          maxChars={LIMITS.description}
          placeholder="Chuyên môn, bằng cấp, khoa/phòng công tác..."
          value={values.moTa}
          onChange={(e) => onChange("moTa", e.target.value)}
          error={errors.moTa}
        />
      </div>
    </Card>
  );
}
