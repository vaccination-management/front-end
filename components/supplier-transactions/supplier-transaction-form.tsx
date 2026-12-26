"use client";

import Link from "next/link";
import { useCallback, useState, type SubmitEvent } from "react";
import { AuthResult, primaryActionClass } from "@/components/auth/auth-result";
import { Icon } from "@/components/icon";
import { Card } from "@/components/ui/card";
import {
  compactFieldClass,
  FieldRow,
  FormAlert,
  secondaryButtonClass,
  SelectField,
  SubmitButton,
  TextField,
} from "@/components/ui/form-field";
import { saveSupplierTransactionAction } from "@/lib/api/staff-supplier-transaction-actions";
import { formatCurrency, formatDateTime } from "@/lib/format";
import {
  SUPPLIER_TRANSACTION_LIMITS,
  SUPPLIER_TRANSACTION_MESSAGES,
  supplierTransactionRules,
  type GiaoDichNhaCungCapResponse,
  type NhaCungCapResponse,
} from "@/lib/suppliers";
import type { VacXinResponse } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { useDefaultToday, useNowIsoDateTime } from "@/lib/use-today";
import type { Schema } from "@/lib/validation";
import { useMarkSaved, withFreshAfterSave } from "@/components/ui/fresh-after-save";

interface SupplierTransactionValues {
  maNhaCungCap: string;
  maVacXin: string;
  maHoaDon: string;
  ngayGiaoDich: string;
  soLuong: string;
  gia: string;
}

const schema: Schema<SupplierTransactionValues> = {
  maNhaCungCap: supplierTransactionRules.supplier(),
  maVacXin: supplierTransactionRules.vaccine(),
  maHoaDon: supplierTransactionRules.invoice(),
  ngayGiaoDich: supplierTransactionRules.date(),
  soLuong: supplierTransactionRules.quantity(),
  gia: supplierTransactionRules.total(),
};

interface SupplierTransactionFormProps {
  transaction: GiaoDichNhaCungCapResponse | null;
  suppliers: NhaCungCapResponse[];
  vaccines: VacXinResponse[];
  /** Supplier preselected when the form is opened from a supplier's page. */
  defaultSupplierId?: number | null;
  backHref: string;
}

function SupplierTransactionFormBody({
  transaction,
  suppliers,
  vaccines,
  defaultSupplierId = null,
  backHref,
}: SupplierTransactionFormProps) {
  const isEdit = transaction !== null;
  const form = useForm<SupplierTransactionValues>({
    initialValues: {
      maNhaCungCap: transaction
        ? String(transaction.maNhaCungCap)
        : defaultSupplierId != null
          ? String(defaultSupplierId)
          : "",
      maVacXin: transaction ? String(transaction.maVacXin) : "",
      maHoaDon: transaction?.maHoaDon ?? "",
      ngayGiaoDich: transaction?.ngayGiaoDich.slice(0, 16) ?? "",
      soLuong: transaction ? String(transaction.soLuong) : "",
      gia: transaction ? String(Math.round(transaction.gia)) : "",
    },
    schema,
  });
  const { values, errors, setField } = form;
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState<GiaoDichNhaCungCapResponse | null>(null);
  const markSaved = useMarkSaved();
  const now = useNowIsoDateTime();
  const applyNow = useCallback((value: string) => setField("ngayGiaoDich", value), [setField]);
  useDefaultToday(values.ngayGiaoDich, applyNow, "now");

  const vaccine = vaccines.find((v) => String(v.maVacXin) === values.maVacXin);
  const quantity = /^\d+$/.test(values.soLuong) && Number(values.soLuong) > 0 ? Number(values.soLuong) : null;
  const total = /^\d+$/.test(values.gia) ? Number(values.gia) : null;
  const unitPrice = quantity && total != null ? Math.round(total / quantity) : null;

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;
    setSubmitting(true);
    const result = await saveSupplierTransactionAction(
      {
        maNhaCungCap: Number(values.maNhaCungCap),
        maVacXin: Number(values.maVacXin),
        maHoaDon: values.maHoaDon.trim(),
        ngayGiaoDich: values.ngayGiaoDich || null,
        soLuong: Number(values.soLuong),
        gia: Number(values.gia),
      },
      transaction,
    );
    setSubmitting(false);
    if (!result.ok) {
      if (result.error.message === SUPPLIER_TRANSACTION_MESSAGES.duplicateInvoice)
        form.setFieldError("maHoaDon", result.error.message);
      else form.setFormError(result.error.message);
      return;
    }
    setSaved(result.data);
    markSaved();
  }

  if (saved) {
    return (
      <Card title={isEdit ? "Đã cập nhật giao dịch" : "Đã ghi nhận giao dịch"}>
        <div className="p-6">
          <AuthResult
            icon="checkCircle"
            tone="success"
            title={isEdit ? "Cập nhật thành công" : "Thêm giao dịch thành công"}
            actions={
              <>
                <Link href={backHref} className={primaryActionClass}>
                  {backHref.startsWith("/suppliers/") ? "Về nhà cung cấp" : "Về danh sách giao dịch"}
                </Link>
                {!isEdit && (
                  <Link
                    href={`/supplier-transactions/new?maNhaCungCap=${saved.maNhaCungCap}`}
                    className="text-sm font-semibold text-teal-700 hover:text-teal-800"
                  >
                    Thêm giao dịch khác
                  </Link>
                )}
              </>
            }
          >
            <p>
              Hóa đơn <strong className="tabular-nums text-slate-900">{saved.maHoaDon}</strong> ·{" "}
              {formatDateTime(saved.ngayGiaoDich)}
            </p>
            <p className="mt-1">
              {saved.tenNhaCungCap} · {saved.tenVacXin} × {saved.soLuong} ·{" "}
              <strong className="tabular-nums text-slate-900">{formatCurrency(saved.gia)}</strong>
            </p>
          </AuthResult>
        </div>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <FormAlert message={form.formError} />
      <Card
        title="Nhà cung cấp và vắc xin"
        description="Ghi nhận hóa đơn mua vắc xin. Giao dịch chỉ tính vào chi phí, không cộng tồn kho: nhập lô ở mục Kho & lô vắc xin."
      >
        <div className="space-y-4 p-5">
          <FieldRow>
            <div className="w-full sm:min-w-72 sm:flex-1">
              <SelectField
                id={form.fieldId("maNhaCungCap")}
                label="Nhà cung cấp"
                required
                icon="truck"
                placeholder="Chọn nhà cung cấp"
                options={suppliers.map((s) => ({ value: String(s.maNhaCungCap), label: s.tenNhaCungCap }))}
                value={values.maNhaCungCap}
                onChange={(e) => setField("maNhaCungCap", e.target.value)}
                error={errors.maNhaCungCap}
              />
            </div>
          </FieldRow>
          <FieldRow>
            <div className="w-full sm:min-w-72 sm:flex-1">
              <SelectField
                id={form.fieldId("maVacXin")}
                label="Vắc xin"
                required
                icon="vial"
                placeholder="Chọn vắc xin"
                options={vaccines.map((v) => ({ value: String(v.maVacXin), label: v.tenVacXin }))}
                value={values.maVacXin}
                onChange={(e) => setField("maVacXin", e.target.value)}
                error={errors.maVacXin}
              />
            </div>
            <div className={compactFieldClass}>
              <TextField
                id={form.fieldId("soLuong")}
                label="Số lượng"
                required
                digitsOnly
                fieldWidth="full"
                maxLength={SUPPLIER_TRANSACTION_LIMITS.quantityDigits}
                value={values.soLuong}
                onChange={(e) => setField("soLuong", e.target.value)}
                error={errors.soLuong}
                hint="Số liều"
              />
            </div>
          </FieldRow>
        </div>
      </Card>

      <Card title="Hóa đơn">
        <div className="space-y-4 p-5">
          <FieldRow>
            <div className="w-full sm:w-64">
              <TextField
                id={form.fieldId("maHoaDon")}
                label="Mã hóa đơn"
                required
                icon="receipt"
                fieldWidth="full"
                maxLength={SUPPLIER_TRANSACTION_LIMITS.invoice}
                placeholder="vd: HD-NCC-2026-001"
                value={values.maHoaDon}
                onChange={(e) => setField("maHoaDon", e.target.value)}
                error={errors.maHoaDon}
                hint="Số hóa đơn trên chứng từ của nhà cung cấp"
              />
            </div>
            <div className="w-full sm:w-64">
              <TextField
                id={form.fieldId("ngayGiaoDich")}
                label="Ngày giao dịch"
                type="datetime-local"
                fieldWidth="full"
                max={now}
                value={values.ngayGiaoDich}
                onChange={(e) => setField("ngayGiaoDich", e.target.value)}
                error={errors.ngayGiaoDich}
              />
            </div>
            <div className="w-full sm:w-64">
              <TextField
                id={form.fieldId("gia")}
                label="Tổng giá trị hóa đơn (₫)"
                required
                digitsOnly
                fieldWidth="full"
                maxLength={SUPPLIER_TRANSACTION_LIMITS.totalDigits}
                placeholder="0"
                value={values.gia}
                onChange={(e) => setField("gia", e.target.value)}
                error={errors.gia}
              />
            </div>
          </FieldRow>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-teal-50/60 px-4 py-3 text-sm">
            <span className="text-slate-600">
              {vaccine
                ? `${vaccine.tenVacXin} × ${quantity ?? "—"}${unitPrice != null ? ` · đơn giá ${formatCurrency(unitPrice)}` : ""}`
                : "Chọn vắc xin và nhập số lượng"}
            </span>
            <span className="text-slate-700">
              Tổng chi{" "}
              <strong className="text-lg tabular-nums text-teal-800">
                {total != null ? formatCurrency(total) : "—"}
              </strong>
            </span>
          </div>
        </div>
      </Card>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Link href={backHref} className={secondaryButtonClass}>
          <Icon name="chevronRight" className="size-4 rotate-180" />
          Quay lại
        </Link>
        <SubmitButton loading={submitting} loadingText="Đang lưu..." fullWidth={false}>
          {isEdit ? "Lưu thay đổi" : "Ghi nhận giao dịch"}
        </SubmitButton>
      </div>
    </form>
  );
}

export const SupplierTransactionForm = withFreshAfterSave(SupplierTransactionFormBody);
