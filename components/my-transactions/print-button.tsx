"use client";

import { primaryLinkClass } from "@/components/dashboard/page-header";
import { Icon } from "@/components/icon";

const printStyles = `@media print {
  body * { visibility: hidden; }
  #bien-lai, #bien-lai * { visibility: visible; }
  #bien-lai { position: absolute; inset: 0 auto auto 0; width: 100%; border: 0; box-shadow: none; }
}`;

export function PrintButton() {
  return (
    <>
      <style>{printStyles}</style>
      <button type="button" className={primaryLinkClass} onClick={() => window.print()}>
        <Icon name="receipt" className="size-4" />
        In biên lai
      </button>
    </>
  );
}
