"use client";

import { cn } from "@/lib/utils";
import { useVisualTheme } from "@/components/providers/visual-theme-provider";

export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
  className,
}: {
  title: string;
  description?: string;
  eyebrow?: string;
  actions?: React.ReactNode;
  className?: string;
}) {
  const { identity } = useVisualTheme();
  const isNx4t = identity === "nx4t";

  return (
    <div
      className={cn(
        "mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="min-w-0">
        {isNx4t && (
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-[#83909e] dark:text-[#a6b4c8]">
            {eyebrow || "WORKSPACE REGULATÓRIO"}
          </p>
        )}
        <h1
          className={cn(
            isNx4t
              ? "text-[24px] sm:text-[28px] font-semibold tracking-[-0.03em] leading-tight text-[#1c293a] dark:text-[#e5edf7]"
              : "text-2xl font-bold tracking-tight text-foreground",
          )}
        >
          {title}
        </h1>
        {description && (
          <p
            className={cn(
              isNx4t
                ? "mt-1 text-[13px] text-[#6b7686] dark:text-[#a6b4c8] leading-relaxed"
                : "mt-1.5 text-[15px] text-muted-foreground leading-snug",
            )}
          >
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2 pt-0.5">{actions}</div>}
    </div>
  );
}
