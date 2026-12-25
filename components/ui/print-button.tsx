"use client";

import { primaryLinkClass } from "@/components/dashboard/page-header";
import { Icon } from "@/components/icon";

interface PrintButtonProps {
  /** id of the element that is printed alone; everything else on the page is hidden while printing. */
  targetId: string;
  label: string;
}

export function PrintButton({ targetId, label }: PrintButtonProps) {
  const printStyles = `@media print {
  body * { visibility: hidden; }
  #${targetId}, #${targetId} * { visibility: visible; }
  #${targetId} { position: absolute; inset: 0 auto auto 0; width: 100%; border: 0; box-shadow: none; }
}`;
  return (
    <>
      <style>{printStyles}</style>
      <button type="button" className={primaryLinkClass} onClick={() => window.print()}>
        <Icon name="receipt" className="size-4" />
        {label}
      </button>
    </>
  );
}
