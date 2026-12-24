import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icon";

interface ErrorStateProps {
  icon: IconName;
  tone: "danger" | "neutral";
  code?: string;
  title: string;
  children: ReactNode;
  actions?: ReactNode;
  detail?: ReactNode;
}

const tones = {
  danger: "bg-rose-50 text-rose-600 ring-rose-50/60",
  neutral: "bg-teal-50 text-teal-700 ring-teal-50/60",
};

export function ErrorState({ icon, tone, code, title, children, actions, detail }: ErrorStateProps) {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6" role={tone === "danger" ? "alert" : undefined}>
      <div className="flex w-full max-w-md flex-col items-center text-center">
        <div className={`flex size-14 items-center justify-center rounded-full ring-8 ${tones[tone]}`}>
          <Icon name={icon} className="size-7" />
        </div>
        {code && <p className="mt-6 text-sm font-semibold tracking-wide text-slate-400">{code}</p>}
        <h1 className={`${code ? "mt-1" : "mt-6"} text-2xl font-bold text-slate-900`}>{title}</h1>
        <div className="mt-2 text-sm leading-relaxed text-slate-600">{children}</div>
        {actions && <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:flex-row">{actions}</div>}
        {detail && <div className="mt-6 w-full">{detail}</div>}
      </div>
    </div>
  );
}

export const errorPrimaryClass =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-teal-700 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800";

export const errorSecondaryClass =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50";
