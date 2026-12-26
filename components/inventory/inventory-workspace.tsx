"use client";

import { useState } from "react";
import { Icon, type IconName } from "@/components/icon";
import type { StockResult } from "@/lib/api/staff-inventory-actions";
import type { KhoVacXinResponse, PhieuNhapXuatKhoResponse, VacXinResponse } from "@/lib/types";
import { ExportPanel } from "./export-panel";
import { ImportPanel } from "./import-panel";
import { LotEditPanel } from "./lot-edit-panel";
import { ReceiptHistory } from "./receipt-history";
import { StockOverview } from "./stock-overview";

type Tab = "overview" | "import" | "export" | "history" | "edit";

const tabs: { id: Tab; label: string; icon: IconName }[] = [
  { id: "overview", label: "Tình hình kho", icon: "package" },
  { id: "import", label: "Nhập vắc xin", icon: "plus" },
  { id: "export", label: "Xuất vắc xin", icon: "truck" },
  { id: "history", label: "Lịch sử phiếu", icon: "receipt" },
];

interface InventoryWorkspaceProps {
  lots: KhoVacXinResponse[];
  receipts: PhieuNhapXuatKhoResponse[];
  vaccines: VacXinResponse[];
  canMoveStock: boolean;
  canEditLots: boolean;
  canDeleteLots: boolean;
  /** Tab shown first, e.g. "history" when coming back from a receipt. */
  initialTab?: "overview" | "history" | "import";
  /** Vaccine preselected in the import tab (`/inventory?tab=import&maVacXin=…`). */
  importVaccineId?: number | null;
}

export function InventoryWorkspace({
  lots: initialLots,
  receipts: initialReceipts,
  vaccines,
  canMoveStock,
  canEditLots,
  canDeleteLots,
  initialTab = "overview",
  importVaccineId = null,
}: InventoryWorkspaceProps) {
  const visibleTabs = canMoveStock ? tabs : tabs.filter((t) => t.id !== "import" && t.id !== "export");
  const [tab, setTab] = useState<Tab>(initialTab === "import" && !canMoveStock ? "overview" : initialTab);
  const [editingLot, setEditingLot] = useState<KhoVacXinResponse | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [lots, setLots] = useState(initialLots);
  const [receipts, setReceipts] = useState(initialReceipts);
  const [exportLotId, setExportLotId] = useState<number | null>(null);
  const [exportPanelKey, setExportPanelKey] = useState(0);

  function applyResult({ lot, receipt }: StockResult) {
    setLots((prev) => (prev.some((l) => l.maLoKho === lot.maLoKho) ? prev.map((l) => (l.maLoKho === lot.maLoKho ? lot : l)) : [lot, ...prev]));
    setReceipts((prev) => [receipt, ...prev]);
  }

  function openEdit(lot: KhoVacXinResponse) {
    setNotice(null);
    setEditingLot(lot);
    setTab("edit");
  }

  function handleDeleted(lot: KhoVacXinResponse) {
    setLots((prev) => prev.filter((l) => l.maLoKho !== lot.maLoKho));
    setNotice(`Đã xóa lô ${lot.soLo} của ${lot.tenVacXin}.`);
  }

  function openExport(maLoKho: number | null) {
    setExportLotId(maLoKho);
    setExportPanelKey((k) => k + 1);
    setTab("export");
  }

  return (
    <div className="space-y-6">
      <div className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 shadow-sm" role="tablist">
        {visibleTabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setNotice(null);
                if (t.id === "export") openExport(null);
                else setTab(t.id);
              }}
              className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                active ? "bg-teal-700 text-white shadow-sm" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon name={t.icon} className="size-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      <div role="tabpanel">
        {tab === "overview" && (
          <StockOverview
            lots={lots}
            canEdit={canEditLots}
            canDelete={canDeleteLots}
            notice={notice}
            onExport={canMoveStock ? openExport : undefined}
            onEdit={openEdit}
            onDeleted={handleDeleted}
          />
        )}
        {tab === "edit" && editingLot && (
          <LotEditPanel
            key={editingLot.maLoKho}
            lot={editingLot}
            onSaved={(lot) => setLots((prev) => prev.map((l) => (l.maLoKho === lot.maLoKho ? lot : l)))}
            onBack={() => setTab("overview")}
          />
        )}
        {tab === "import" && (
          <ImportPanel
            vaccines={vaccines}
            lots={lots}
            onImported={applyResult}
            onBack={() => setTab("overview")}
            initialVaccineId={importVaccineId}
          />
        )}
        {tab === "export" && (
          <ExportPanel
            key={exportPanelKey}
            lots={lots}
            initialLotId={exportLotId}
            onExported={applyResult}
            onBack={() => setTab("overview")}
          />
        )}
        {tab === "history" && <ReceiptHistory receipts={receipts} />}
      </div>
    </div>
  );
}
