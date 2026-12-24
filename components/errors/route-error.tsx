"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Icon } from "@/components/icon";
import { siteConfig } from "@/lib/site";
import { ErrorState, errorPrimaryClass, errorSecondaryClass } from "./error-state";

interface RouteErrorProps {
  error: unknown;
  retry: () => void;
  homeHref: string;
  homeLabel: string;
}

export function RouteError({ error, retry, homeHref, homeLabel }: RouteErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest = error instanceof Error && "digest" in error && error.digest ? String(error.digest) : null;
  const devMessage = process.env.NODE_ENV !== "production" && error instanceof Error ? error.message : null;

  return (
    <ErrorState
      icon="alertTriangle"
      tone="danger"
      title="Không tải được trang này"
      actions={
        <>
          <button type="button" onClick={() => retry()} className={errorPrimaryClass}>
            <Icon name="activity" className="size-4" />
            Thử lại
          </button>
          <Link href={homeHref} className={errorSecondaryClass}>
            {homeLabel}
          </Link>
        </>
      }
      detail={
        (digest || devMessage) && (
          <div className="rounded-lg bg-slate-50 px-4 py-3 text-left text-xs text-slate-500">
            {devMessage && <p className="break-words font-medium text-slate-700">{devMessage}</p>}
            {digest && <p className={devMessage ? "mt-1" : ""}>Mã lỗi: {digest}</p>}
          </div>
        )
      }
    >
      <p>
        Đã có lỗi khi tải dữ liệu. Máy chủ có thể đang bận hoặc tạm mất kết nối, vui lòng thử lại sau ít phút. Nếu lỗi
        vẫn lặp lại, hãy liên hệ {siteConfig.hotline} và cung cấp mã lỗi bên dưới.
      </p>
    </ErrorState>
  );
}
