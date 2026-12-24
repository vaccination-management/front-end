import Link from "next/link";
import { ErrorState, errorPrimaryClass, errorSecondaryClass } from "./error-state";

interface NotFoundStateProps {
  homeHref: string;
  homeLabel: string;
  secondary?: { href: string; label: string };
}

export function NotFoundState({ homeHref, homeLabel, secondary }: NotFoundStateProps) {
  return (
    <ErrorState
      icon="search"
      tone="neutral"
      code="404"
      title="Không tìm thấy trang"
      actions={
        <>
          <Link href={homeHref} className={errorPrimaryClass}>
            {homeLabel}
          </Link>
          {secondary && (
            <Link href={secondary.href} className={errorSecondaryClass}>
              {secondary.label}
            </Link>
          )}
        </>
      }
    >
      <p>Đường dẫn không đúng, hoặc dữ liệu bạn tìm đã bị xóa hay không còn tồn tại.</p>
    </ErrorState>
  );
}
