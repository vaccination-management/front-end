"use client";

import { useMemo, useState, type SubmitEvent } from "react";
import { Icon } from "@/components/icon";
import { Card } from "@/components/ui/card";
import {
  compactFieldClass,
  FormAlert,
  FormSuccess,
  secondaryButtonClass,
  SubmitButton,
  TextField,
} from "@/components/ui/form-field";
import { formatDate, formatNumber } from "@/lib/format";
import { exportStockAction, type StockResult } from "@/lib/api/staff-inventory-actions";
import type { KhoVacXinResponse } from "@/lib/types";
import { useForm } from "@/lib/use-form";
import { useTodayIso } from "@/lib/use-today";
import { fieldRules, type Schema } from "@/lib/validation";
import { ExpiryText, LotStatusBadge, ReceiptSummary } from "./stock-badges";
import { EXPIRING_DAYS } from "./stock-overview";

interface ExportFormValues {
  maLoKho: string;
  soLuong: string;
}

interface ExportPanelProps {
  lots: KhoVacXinResponse[];
  initialLotId: number | null;
  onExported: (result: StockResult) => void;
  onBack: () => void;
}

export function ExportPanel({ lots, initialLotId, onExported, onBack }: ExportPanelProps) {
  const schema: Schema<ExportFormValues> = {
    maLoKho: fieldRules.lot(),
    soLuong: fieldRules.exportQuantity<ExportFormValues>(
      (v) => lots.find((l) => String(l.maLoKho) === v.maLoKho)?.soLuongTon ?? null,
    ),
  };
  const form = useForm<ExportFormValues>({
    initialValues: { maLoKho: initialLotId ? String(initialLotId) : "", soLuong: "" },
    schema,
    idPrefix: "xuat-",
  });
  const { values, errors, setField } = form;
  const [keyword, setKeyword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [lastResult, setLastResult] = useState<StockResult | null>(null);
  const [idempotencyKey, setIdempotencyKey] = useState<string | null>(null);
  const expiringBefore = useTodayIso(EXPIRING_DAYS);

  const visible = useMemo(() => {
    const k = keyword.trim().toLowerCase();
    return lots
      .filter((l) => !k || [l.tenVacXin, l.soLo, l.loaiVacXin].some((v) => v?.toLowerCase().includes(k)))
      .sort((a, b) => Number(b.tinhTrang === "CON_HANG") - Number(a.tinhTrang === "CON_HANG") || a.hanSuDung.localeCompare(b.hanSuDung));
  }, [lots, keyword]);
  const selected = lots.find((l) => String(l.maLoKho) === values.maLoKho);
  const focusLotId = selected?.maLoKho ?? visible.find((l) => l.tinhTrang === "CON_HANG")?.maLoKho;

  function updateField<K extends keyof ExportFormValues>(field: K, value: ExportFormValues[K]) {
    setLastResult(null);
    setIdempotencyKey(null);
    setField(field, value);
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.validate()) return;
    const key = idempotencyKey ?? crypto.randomUUID();
    setIdempotencyKey(key);
    setSubmitting(true);
    const result = await exportStockAction({ maLoKho: Number(values.maLoKho), soLuong: Number(values.soLuong) }, key);
    setSubmitting(false);
    if (!result.ok) {
      if (result.error.message.startsWith("Số lượng")) form.setFieldError("soLuong", result.error.message);
      else form.setFormError(result.error.message);
      return;
    }
    onExported(result.data);
    setLastResult(result.data);
    setIdempotencyKey(null);
    form.setValues({ maLoKho: result.data.lot.soLuongTon > 0 ? values.maLoKho : "", soLuong: "" });
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <FormAlert message={form.formError} />
      <FormSuccess
        message={
          lastResult
            ? `Đã xuất ${lastResult.receipt.soLuong} liều ${lastResult.receipt.tenVacXin} từ lô ${lastResult.receipt.soLo}. Tồn còn ${lastResult.receipt.soLuongTonHienTai}.`
            : null
        }
      />
      <Card
        title="Chọn vắc xin cần xuất"
        description="Chỉ chọn được lô còn hàng và còn hạn. Ưu tiên lô có hạn sử dụng gần nhất (FEFO)."
      >
        <div className="border-b border-slate-100 p-4">
          <div className="max-w-md">
            <TextField
              id="xuat-tim-lo"
              label="Tìm lô"
              icon="search"
              placeholder="Tên vắc xin, loại, số lô"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
        </div>
        <div className="overflow-x-auto" role="radiogroup" aria-label="Chọn lô vắc xin cần xuất">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-xs uppercase tracking-wide text-slate-500">
                <th className="w-12 px-5 py-3" aria-label="Chọn" />
                <th className="px-3 py-3 font-semibold">Vắc xin</th>
                <th className="px-3 py-3 font-semibold">Số lô</th>
                <th className="px-3 py-3 font-semibold">Ngày nhận</th>
                <th className="px-3 py-3 font-semibold">Hạn sử dụng</th>
                <th className="px-3 py-3 text-right font-semibold">Tồn kho</th>
                <th className="px-5 py-3 font-semibold">Tình trạng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((lot) => {
                const selectable = lot.tinhTrang === "CON_HANG";
                const checked = values.maLoKho === String(lot.maLoKho);
                return (
                  <tr
                    key={lot.maLoKho}
                    onClick={() => selectable && updateField("maLoKho", String(lot.maLoKho))}
                    className={`transition ${
                      checked ? "bg-teal-50/70" : selectable ? "cursor-pointer hover:bg-slate-50/70" : "opacity-50"
                    }`}
                  >
                    <td className="px-5 py-3">
                      <input
                        id={lot.maLoKho === focusLotId ? form.fieldId("maLoKho") : undefined}
                        type="radio"
                        name="maLoKho"
                        value={lot.maLoKho}
                        checked={checked}
                        disabled={!selectable}
                        onChange={() => updateField("maLoKho", String(lot.maLoKho))}
                        aria-label={`Chọn lô ${lot.soLo} – ${lot.tenVacXin}`}
                        className="size-4.5 cursor-pointer accent-teal-700 disabled:cursor-not-allowed"
                      />
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-medium text-slate-900">{lot.tenVacXin}</p>
                      <p className="text-xs text-slate-500">{lot.loaiVacXin}</p>
                    </td>
                    <td className="px-3 py-3 font-medium tabular-nums text-slate-800">{lot.soLo}</td>
                    <td className="whitespace-nowrap px-3 py-3 tabular-nums text-slate-700">{formatDate(lot.ngayNhan)}</td>
                    <td className="px-3 py-3">
                      <ExpiryText hanSuDung={lot.hanSuDung} status={lot.tinhTrang} expiringBefore={expiringBefore} />
                    </td>
                    <td className="px-3 py-3 text-right font-semibold tabular-nums text-slate-900">
                      {formatNumber(lot.soLuongTon)}
                    </td>
                    <td className="px-5 py-3">
                      <LotStatusBadge status={lot.tinhTrang} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {errors.maLoKho && (
          <p id={`${form.fieldId("maLoKho")}-error`} className="border-t border-slate-100 px-5 py-3 text-xs text-rose-600">
            {errors.maLoKho}
          </p>
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Số lượng xuất" className="lg:col-span-2">
          <div className="space-y-4 p-5">
            {selected ? (
              <p className="text-sm text-slate-600">
                Lô đã chọn: <strong className="text-slate-900">{selected.soLo}</strong> – {selected.tenVacXin} · tồn{" "}
                <strong className="tabular-nums text-slate-900">{selected.soLuongTon}</strong> liều
              </p>
            ) : (
              <p className="text-sm text-slate-500">Chọn một lô ở bảng phía trên.</p>
            )}
            <div className={compactFieldClass}>
              <TextField
                id={form.fieldId("soLuong")}
                label="Nhập số liều cần xuất"
                required
                digitsOnly
                maxLength={6}
                placeholder="vd: 200"
                value={values.soLuong}
                onChange={(e) => updateField("soLuong", e.target.value)}
                error={errors.soLuong}
              />
            </div>
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
              <button type="button" onClick={onBack} className={secondaryButtonClass}>
                <Icon name="chevronRight" className="size-4 rotate-180" />
                Hủy
              </button>
              <SubmitButton loading={submitting} loadingText="Đang xuất kho..." fullWidth={false}>
                Xuất kho
              </SubmitButton>
            </div>
          </div>
        </Card>
        {lastResult && <ReceiptSummary receipt={lastResult.receipt} />}
      </div>
    </form>
  );
}
