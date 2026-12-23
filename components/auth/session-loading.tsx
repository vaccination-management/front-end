import { Icon } from "@/components/icon";

export function SessionLoading() {
  return (
    <div className="flex min-h-screen flex-1 items-center justify-center gap-2 bg-slate-50 text-sm text-slate-500" role="status">
      <Icon name="loader" className="size-4 animate-spin" />
      Đang tải phiên đăng nhập...
    </div>
  );
}
