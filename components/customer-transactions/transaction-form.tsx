"use client";

import Link from "next/link";
import { useCallback, useMemo, useState, type SubmitEvent } from "react";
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
import {
  TRANSACTION_LIMITS,
  TRANSACTION_MESSAGES,
  transactionRules,
  type GiaoDichKhachHangResponse,
  type KhachHangThuTienResponse,
} from "@/lib/customer-transactions";
import { saveCustomerTransactionAction } from "@/lib/api/staff-finance-actions";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type { VacXinResponse } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { useDefaultToday, useNowIsoDateTime } from "@/lib/use-today";
import type { Schema } from "@/lib/validation";
import { useMarkSaved, withFreshAfterSave } from "@/components/ui/fresh-after-save";

interface TransactionValues {
  maNguoiDung: string;
  maVacXin: string;
  soLuong: string;
  ngayGiaoDich: string;
  maHoaDon: string;
  gia: string;
}

const schema: Schema<TransactionValues> = {
  maNguoiDung: transactionRules.customer(),
  maVacXin: transactionRules.vaccine(),
  soLuong: transactionRules.quantity(),
  ngayGiaoDich: transactionRules.date(),
  maHoaDon: transactionRules.invoice(),
  gia: transactionRules.total(),
};

interface TransactionFormProps {
  transaction: GiaoDichKhachHangResponse | null;
  customers: KhachHangThuTienResponse[];
  vaccines: VacXinResponse[];
}

function TransactionFormBody({ transaction, customers, vaccines }: TransactionFormProps) {
  const isEdit = transaction !== null;
  const backHref = transaction ? `/customer-transactions/${transaction.maGiaoDich}` : "/customer-transactions";
  const form = useForm<TransactionValues>({
    initialValues: {
      maNguoiDung: transaction ? String(transaction.maNguoiDung) : "",
      maVacXin: transaction ? String(transaction.maVacXin) : "",
      soLuong: transaction ? String(transaction.soLuong) : "1",
      ngayGiaoDich: transaction?.ngayGiaoDich.slice(0, 16) ?? "",
      maHoaDon: transaction?.maHoaDon ?? "",
      gia: "",
    },
    schema,
  });
  const { values, errors, setField } = form;
  const [keyword, setKeyword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [saved, setSaved] = useState<GiaoDichKhachHangResponse | null>(null);
  const markSaved = useMarkSaved();
  const now = useNowIsoDateTime();
  const applyNow = useCallback((value: string) => setField("ngayGiaoDich", value), [setField]);
  useDefaultToday(values.ngayGiaoDich, applyNow, "now");

  const customerOptions = useMemo(() => {
    const k = keyword.trim().toLowerCase().replace(/\s/g, "");
    return customers
      .filter(
        (c) =>
          String(c.maNguoiDung) === values.maNguoiDung ||
          !k ||
          String(c.maNguoiDung) === k ||
          [c.hoTen, c.soDienThoai, c.email].some((v) => v?.toLowerCase().replace(/\s/g, "").includes(k)),
      )
      .map((c) => ({
        value: String(c.maNguoiDung),
        label: `KH-${c.maNguoiDung} · ${c.hoTen}${c.soDienThoai ? ` · ${c.soDienThoai}` : ""}`,
      }));
  }, [customers, keyword, values.maNguoiDung]);

  const vaccine = vaccines.find((v) => String(v.maVacXin) === values.maVacXin);
  const quantity = /^\d+$/.test(values.soLuong) ? Number(values.soLuong) : null;
  const keepsTotal =
    transaction !== null && String(transaction.maVacXin) === values.maVacXin && String(transaction.soLuong) === values.soLuong;
  const autoTotal = keepsTotal
    ? transaction.gia
    : vaccine?.giaBan != null && quantity
      ? vaccine.giaBan * quantity
      : null;
  const finalTotal = values.gia.trim() ? Number(values.gia) : autoTotal;

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;
    if (!values.gia.trim() && autoTotal == null && vaccine) {
      form.setFieldError("gia", TRANSACTION_MESSAGES.noPrice(vaccine.tenVacXin));
      return;
    }
    setSubmitting(true);
    const result = await saveCustomerTransactionAction(
      {
        maNguoiDung: Number(values.maNguoiDung),
        maVacXin: Number(values.maVacXin),
        soLuong: values.soLuong.trim() ? Number(values.soLuong) : null,
        ngayGiaoDich: values.ngayGiaoDich || null,
        maHoaDon: values.maHoaDon.trim() || null,
        gia: values.gia.trim() ? Number(values.gia) : null,
      },
      transaction,
    );
    setSubmitting(false);
    if (!result.ok) {
      if (result.error.message === TRANSACTION_MESSAGES.duplicateInvoice)
        form.setFieldError("maHoaDon", result.error.message);
      else form.setFormError(result.error.message);
      return;
    }
    setSaved(result.data);
    markSaved();
  }

  if (saved) {
    return (
      <Card title={isEdit ? "Đã cập nhật giao dịch" : "Đã ghi nhận thanh toán"}>
        <div className="p-6">
          <AuthResult
            icon="checkCircle"
            tone="success"
            title={isEdit ? "Cập nhật thành công" : "Thu tiền thành công"}
            actions={
              <>
                <Link href={isEdit ? backHref : "/customer-transactions"} className={primaryActionClass}>
                  {isEdit ? "Về biên lai" : "Về danh sách giao dịch"}
                </Link>
                {!isEdit && (
                  <Link href="/customer-transactions/new" className="text-sm font-semibold text-teal-700 hover:text-teal-800">
                    Thu tiền giao dịch khác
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
              {saved.tenNguoiDung} · {saved.tenVacXin} × {saved.soLuong} ·{" "}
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
      <Card title="Khách hàng và vắc xin" description="Giao dịch không gắn với đăng ký tiêm và không trừ kho.">
        <div className="space-y-4 p-5">
          <FieldRow>
            <div className="w-full sm:w-72">
              <TextField
                id="gd-tim-khach"
                label="Tìm khách hàng"
                icon="search"
                placeholder="Họ tên, số điện thoại, mã KH"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>
            <div className="w-full sm:min-w-72 sm:flex-1">
              <SelectField
                id={form.fieldId("maNguoiDung")}
                label="Khách hàng"
                required
                icon="user"
                placeholder={customerOptions.length ? "Chọn khách hàng" : "Không tìm thấy khách hàng"}
                options={customerOptions}
                value={values.maNguoiDung}
                onChange={(e) => setField("maNguoiDung", e.target.value)}
                error={errors.maNguoiDung}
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
                options={vaccines.map((v) => ({
                  value: String(v.maVacXin),
                  label: `${v.tenVacXin} · ${v.giaBan != null ? formatCurrency(v.giaBan) : "chưa có giá"}`,
                }))}
                value={values.maVacXin}
                onChange={(e) => setField("maVacXin", e.target.value)}
                error={errors.maVacXin}
              />
            </div>
            <div className={compactFieldClass}>
              <TextField
                id={form.fieldId("soLuong")}
                label="Số lượng"
                digitsOnly
                fieldWidth="full"
                maxLength={3}
                value={values.soLuong}
                onChange={(e) => setField("soLuong", e.target.value)}
                error={errors.soLuong}
                hint={`Số liều, tối đa ${TRANSACTION_LIMITS.quantityMax}`}
              />
            </div>
          </FieldRow>
        </div>
      </Card>

      <Card title="Thanh toán">
        <div className="space-y-4 p-5">
          <FieldRow>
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
                id={form.fieldId("maHoaDon")}
                label="Mã hóa đơn"
                icon="receipt"
                fieldWidth="full"
                maxLength={TRANSACTION_LIMITS.invoice}
                placeholder="Tự sinh HDKH-năm-mã"
                value={values.maHoaDon}
                onChange={(e) => setField("maHoaDon", e.target.value)}
                error={errors.maHoaDon}
                hint={isEdit ? "Bỏ trống để giữ mã cũ" : "Bỏ trống để hệ thống tự sinh"}
              />
            </div>
            <div className="w-full sm:w-64">
              <TextField
                id={form.fieldId("gia")}
                label="Tổng tiền (₫)"
                digitsOnly
                fieldWidth="full"
                maxLength={TRANSACTION_LIMITS.totalDigits}
                placeholder={autoTotal != null ? String(autoTotal) : "0"}
                value={values.gia}
                onChange={(e) => setField("gia", e.target.value)}
                error={errors.gia}
                hint={keepsTotal ? "Bỏ trống để giữ tổng tiền cũ" : "Bỏ trống để tính theo giá bán × số lượng"}
              />
            </div>
          </FieldRow>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-teal-50/60 px-4 py-3 text-sm">
            <span className="text-slate-600">
              {vaccine
                ? `${vaccine.tenVacXin} × ${quantity ?? "—"}${
                    !values.gia.trim() && !keepsTotal && vaccine.giaBan != null
                      ? ` · đơn giá ${formatCurrency(vaccine.giaBan)}`
                      : ""
                  }`
                : "Chọn vắc xin để tính tiền"}
            </span>
            <span className="text-slate-700">
              Khách cần trả{" "}
              <strong className="text-lg tabular-nums text-teal-800">
                {finalTotal != null ? formatCurrency(finalTotal) : "—"}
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
          {isEdit ? "Lưu thay đổi" : "Ghi nhận thanh toán"}
        </SubmitButton>
      </div>
    </form>
  );
}

export const TransactionForm = withFreshAfterSave(TransactionFormBody);
