import { siteConfig } from "@/lib/site";
import { Icon } from "./icon";

interface BrandLogoProps {
  variant?: "light" | "dark";
  subtitle?: boolean;
}

export function BrandLogo({ variant = "dark", subtitle = true }: BrandLogoProps) {
  const isLight = variant === "light";
  return (
    <div className="flex items-center gap-3">
      <div
        className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${
          isLight ? "bg-white text-teal-700" : "bg-teal-700 text-white"
        } shadow-sm`}
      >
        <Icon name="shieldPlus" className="size-6" />
      </div>
      <div className="leading-tight">
        <p className={`text-base font-bold ${isLight ? "text-white" : "text-slate-900"}`}>
          {siteConfig.name}
        </p>
        {subtitle && (
          <p className={`text-xs ${isLight ? "text-teal-100" : "text-slate-500"}`}>
            {siteConfig.description}
          </p>
        )}
      </div>
    </div>
  );
}
