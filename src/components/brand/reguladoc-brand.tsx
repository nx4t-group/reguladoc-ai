"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export function RegulaDocBrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 42"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <path
        d="M21 4H7a2 2 0 0 0-2 2v30a2 2 0 0 0 2 2h23V13Z"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      />
      <path
        d="M21 4v9h9M11 18h9"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
      />
      <path
        d="m12 27 5 5 14-15"
        stroke="currentColor"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function RegulaDocWordmark({
  onDark = true,
  compact = false,
  className,
}: {
  onDark?: boolean;
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2.5 font-bold tracking-[-0.03em] select-none",
        onDark ? "text-white" : "text-[#1c293a] dark:text-[#e5edf7]",
        compact ? "justify-center" : "",
        className,
      )}
    >
      <span
        className={cn(
          "grid place-items-center shrink-0",
          onDark ? "text-[#71ae29]" : "text-[#082652] dark:text-[#a1d16b]",
        )}
      >
        <RegulaDocBrandMark className={compact ? "h-9 w-8" : "h-8 w-7"} />
      </span>
      {!compact && (
        <span className="whitespace-nowrap text-[21px] leading-none">
          RegulaDoc{" "}
          <span
            className={cn(
              "ml-0.5 inline-block rounded-[5px] border px-1.5 py-[1px] align-middle text-[10px] font-semibold tracking-[0.02em]",
              onDark
                ? "border-[#71ae29]/45 text-[#d7eabf]"
                : "border-[#d7e8d9] text-[#082652] dark:border-[#71ae29]/45 dark:text-[#a1d16b]",
            )}
          >
            AI
          </span>
        </span>
      )}
    </div>
  );
}

export function Nx4tLogo({
  variant,
  className,
  width,
}: {
  variant: "azul-verde" | "branca-verde" | "clara-tagline" | "x";
  className?: string;
  width?: number;
}) {
  const srcMap = {
    "azul-verde": "/nx4t/nx4t-azul-verde.svg",
    "branca-verde": "/nx4t/nx4t-branca-verde.svg",
    "clara-tagline": "/nx4t/nx4t-clara-tagline.svg",
    x: "/nx4t/nx4t-x.svg",
  } as const;

  const altMap = {
    "azul-verde": "NX4T",
    "branca-verde": "NX4T",
    "clara-tagline": "NX4T — assinatura oficial com tagline",
    x: "NX4T",
  } as const;

  const defaultWidth =
    variant === "clara-tagline" ? 200 : variant === "x" ? 44 : 96;

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={srcMap[variant]}
      alt={altMap[variant]}
      width={width ?? defaultWidth}
      className={cn(
        "block h-auto object-contain",
        variant === "clara-tagline"
          ? "min-w-[180px]"
          : variant === "x"
            ? "w-11"
            : "min-w-[96px]",
        className,
      )}
    />
  );
}
