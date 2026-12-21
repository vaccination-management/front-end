import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icon";

const tones = {
  success: "bg-emerald-50 text-emerald-600 ring-emerald-50/50",
  info: "bg-teal-50 text-teal-700 ring-teal-50/50",
  danger: "bg-rose-50 text-rose-600 ring-rose-50/50",
} as const;

interface AuthResultProps {
  icon: IconName;
  tone: keyof typeof tones;
  title: string;
  children: ReactNode;
  actions?: ReactNode;
}

export function AuthResult({ icon, tone, title, children, actions }: AuthResultProps) {
  return (
    <div className="flex flex-col items-center py-4 text-center" role="status">
      <div className={`flex size-14 items-center justify-center rounded-full ring-8 ${tones[tone]}`}>
        <Icon name={icon} className="size-7" />
      </div>
      <p className="mt-5 text-xl font-bold text-slate-900">{title}</p>
      <div className="mt-2 max-w-sm text-sm text-slate-600">{children}</div>
      {actions && <div className="mt-6 flex w-full flex-col items-center gap-3">{actions}</div>}
    </div>
  );
}

export const primaryActionClass =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-teal-700 px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800";

export const linkActionClass = "text-sm font-semibold text-teal-700 hover:text-teal-800 disabled:text-slate-400";
