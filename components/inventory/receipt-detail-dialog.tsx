"use client";

import { useEffect, useRef } from "react";
import { Icon } from "@/components/icon";
import type { PhieuNhapXuatKhoResponse } from "@/lib/types";
import { ReceiptSummary } from "./stock-badges";

interface ReceiptDetailDialogProps {
  receipt: PhieuNhapXuatKhoResponse | null;
  onClose: () => void;
}

export function ReceiptDetailDialog({ receipt, onClose }: ReceiptDetailDialogProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!receipt) return;
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [receipt, onClose]);

  if (!receipt) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button type="button" aria-label="Đóng" onClick={onClose} className="absolute inset-0 bg-slate-900/40" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="receipt-detail-title"
        className="relative w-full max-w-md rounded-2xl bg-white p-5 shadow-xl"
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 id="receipt-detail-title" className="font-semibold text-slate-900">
            Chi tiết phiếu PK-{receipt.maPhieuKho}
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex size-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            <Icon name="x" className="size-4.5" />
          </button>
        </div>
        <ReceiptSummary receipt={receipt} />
        <p className="mt-3 text-xs text-slate-500">Phiếu nhập/xuất kho không sửa hoặc xóa được sau khi lưu.</p>
      </div>
    </div>
  );
}
