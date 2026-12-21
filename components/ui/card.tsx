import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/icon";

interface CardProps {
  title: string;
  description?: string;
  action?: { label: string; href: string };
  headerExtra?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Card({ title, description, action, headerExtra, children, className = "" }: CardProps) {
  return (
    <section className={`min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm ${className}`}>
      <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
        <div>
          <h2 className="font-semibold text-slate-900">{title}</h2>
          {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
        </div>
        {action && (
          <Link
            href={action.href}
            className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-teal-700 hover:text-teal-800"
          >
            {action.label}
            <Icon name="chevronRight" className="size-4" />
          </Link>
        )}
        {headerExtra}
      </div>
      {children}
    </section>
  );
}
