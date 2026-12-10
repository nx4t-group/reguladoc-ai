"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

import { cn } from "@/lib/utils";
import type { Role } from "@/lib/constants";
import { Nx4tLogo, RegulaDocWordmark } from "@/components/brand/reguladoc-brand";
import { useVisualTheme } from "@/components/providers/visual-theme-provider";
import { NAV_SECTIONS } from "./nav-config";

export function MobileNav({ role }: { role: Role }) {
  const pathname = usePathname();
  const { identity } = useVisualTheme();
  const isNx4t = identity === "nx4t";
  const [open, setOpen] = React.useState(false);

  const visibleSections = NAV_SECTIONS.map((section) => {
    if (section.roles && !section.roles.includes(role)) return null;
    const filteredItems = section.items.filter((item) => !item.roles || item.roles.includes(role));
    if (filteredItems.length === 0) return null;
    return { ...section, items: filteredItems };
  }).filter(Boolean) as typeof NAV_SECTIONS;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden h-10 w-10 shrink-0">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Abrir menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className={cn(
          "flex w-[min(85vw,18rem)] flex-col p-0 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]",
          isNx4t
            ? "border-r border-white/10 bg-[#082652] text-[#aab6c8]"
            : "border-r border-stone-800/80 sidebar-wood text-stone-300",
        )}
      >
        <div
          className={cn(
            "flex h-16 items-center px-5",
            isNx4t ? "border-b border-white/10" : "border-b border-stone-800/60",
          )}
        >
          {isNx4t ? (
            <RegulaDocWordmark onDark />
          ) : (
            <div className="flex items-center gap-2">
              <span className="font-serif tracking-wider text-lg font-bold text-stone-100">RegulaDoc</span>
              <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-leaf-700/80 text-emerald-100 border border-leaf-600/60">AI</span>
            </div>
          )}
        </div>

        <nav className="flex-1 space-y-4 overflow-y-auto px-3.5 py-5">
          {visibleSections.map((section, idx) => (
            <div key={section.title || `sec-${idx}`} className="space-y-1">
              <div
                className={cn(
                  "px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-widest",
                  isNx4t ? "text-[#72839b]" : "text-stone-400",
                )}
              >
                {section.title || "Controle Regulatório"}
              </div>
              <div className="space-y-1">
                {section.items.map((item) => {
                  const isActive = item.href === "/painel" ? pathname === "/painel" : pathname.startsWith(item.href);
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={cn(
                        "relative flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm transition-all",
                        isNx4t
                          ? isActive
                            ? "bg-[#71ae29]/15 text-white font-medium before:absolute before:left-0 before:top-1/2 before:h-[18px] before:w-[3px] before:-translate-y-1/2 before:rounded-[2px] before:bg-[#71ae29]"
                            : "text-[#9faec2] hover:bg-white/[0.06] hover:text-white"
                          : isActive
                            ? "bg-bordeaux-800 text-stone-50 font-medium shadow-inner border border-bordeaux-700/60"
                            : "text-stone-300 hover:text-stone-100 hover:bg-stone-800/60",
                      )}
                    >
                      <div className="flex items-center gap-3 truncate">
                        <Icon
                          className={cn(
                            "h-4 w-4 shrink-0",
                            isNx4t
                              ? isActive
                                ? "text-[#d7edb9]"
                                : "text-[#9faec2]"
                              : isActive
                                ? "text-amber-200"
                                : "text-stone-400",
                          )}
                        />
                        <span className="truncate">{item.label}</span>
                      </div>
                      {!isNx4t && isActive && (
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_#34d399] shrink-0" />
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {isNx4t && (
          <div className="mt-auto flex items-center justify-between border-t border-white/10 px-5 py-4">
            <span className="text-[10px] text-[#73859e]">Uma solução</span>
            <Nx4tLogo variant="branca-verde" width={100} />
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
