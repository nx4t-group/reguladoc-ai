"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Role } from "@/lib/constants";
import { Nx4tLogo, RegulaDocWordmark } from "@/components/brand/reguladoc-brand";
import { useVisualTheme } from "@/components/providers/visual-theme-provider";
import { NAV_SECTIONS } from "./nav-config";

function getInitials(name?: string) {
  if (!name) return "RD";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Sidebar({
  role,
  planLabel,
  organizationName,
  alertCount,
}: {
  role: Role;
  planLabel?: string;
  organizationName?: string;
  alertCount?: number;
}) {
  const pathname = usePathname();
  const { identity, sidebarCollapsed } = useVisualTheme();

  const visibleSections = NAV_SECTIONS.map((section) => {
    if (section.roles && !section.roles.includes(role)) {
      return null;
    }
    const filteredItems = section.items.filter((item) => !item.roles || item.roles.includes(role));
    if (filteredItems.length === 0) return null;
    return { ...section, items: filteredItems };
  }).filter(Boolean) as typeof NAV_SECTIONS;

  if (identity === "classic") {
    return (
      <aside className="sidebar-wood fixed inset-y-0 left-0 z-40 hidden w-72 flex-col justify-between border-r border-stone-800/80 text-stone-300 select-none lg:flex">
        <div>
          <div className="px-6 py-5 border-b border-stone-800/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-serif tracking-wider text-xl font-bold text-stone-100">RegulaDoc</span>
              <span className="text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.5 rounded bg-leaf-700/80 text-emerald-100 border border-leaf-600/60">AI</span>
            </div>
          </div>

          <nav className="px-3.5 py-5 space-y-4 overflow-y-auto">
            {visibleSections.map((section, idx) => (
              <div key={section.title || `sec-${idx}`} className="space-y-1">
                <div className="px-3 pb-1.5 text-[10px] font-semibold text-stone-400 uppercase tracking-widest">
                  {section.title || "Controle Regulatório"}
                </div>
                <div className="space-y-1">
                  {section.items.map((item) => {
                    const isActive =
                      item.href === "/painel"
                        ? pathname === "/painel"
                        : pathname.startsWith(item.href);
                    const Icon = item.icon;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm transition-all",
                          isActive
                            ? "bg-bordeaux-800 text-stone-50 font-medium shadow-inner border border-bordeaux-700/60"
                            : "text-stone-300 hover:text-stone-100 hover:bg-stone-800/60",
                        )}
                      >
                        <div className="flex items-center gap-3 truncate">
                          <Icon
                            className={cn(
                              "h-4 w-4 shrink-0 transition-colors",
                              isActive ? "text-amber-200" : "text-stone-400",
                            )}
                          />
                          <span className="truncate">{item.label}</span>
                        </div>
                        {isActive ? (
                          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_#34d399] shrink-0" />
                        ) : item.badge ? (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-stone-800 text-stone-300 border border-stone-700 font-sans font-semibold shrink-0">
                            {item.badge}
                          </span>
                        ) : null}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>
      </aside>
    );
  }

  const cleanOrgName = (organizationName || "Comissária Brasil").replace(/demo/gi, "Teste");
  const initials = getInitials(cleanOrgName);

  return (
    <aside
      aria-label="Navegação principal"
      className={cn(
        "fixed inset-y-0 left-0 z-40 hidden flex-col bg-[#082652] text-[#aab6c8] select-none transition-[width,padding] duration-200 lg:flex",
        sidebarCollapsed ? "w-[80px] px-2.5 py-6" : "w-[260px] px-4 py-6",
      )}
    >
      {/* Brand */}
      <div className={cn("shrink-0", sidebarCollapsed ? "px-0" : "px-2")}>
        <Link href="/painel" title="RegulaDoc AI">
          <RegulaDocWordmark onDark compact={sidebarCollapsed} />
        </Link>
      </div>

      {/* Workspace Card */}
      <div
        title={`${cleanOrgName} — ambiente do cliente`}
        className={cn(
          "mt-6 mb-5 flex items-center gap-2.5 rounded-[9px] transition-all",
          sidebarCollapsed
            ? "justify-center border-0 p-0"
            : "border border-white/15 px-2.5 py-2.5",
        )}
      >
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[7px] border border-white/10 bg-white/[0.06] text-[11px] font-semibold text-[#d7e2ed]">
          {initials}
        </span>
        {!sidebarCollapsed && (
          <>
            <div className="min-w-0 flex-1">
              <strong className="block truncate text-[12px] font-semibold text-[#e0e6ef]">
                {cleanOrgName}
              </strong>
              <small className="block truncate text-[10px] text-[#92a1b5]">
                Ambiente do cliente
              </small>
            </div>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#8799af]" />
          </>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto space-y-5 pr-0.5">
        {visibleSections.map((section, idx) => (
          <div
            key={section.title || `sec-${idx}`}
            className={cn(
              "space-y-1",
              sidebarCollapsed && idx > 0 && "border-t border-white/15 pt-4",
            )}
          >
            {!sidebarCollapsed && (
              <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#72839b]">
                {section.title || "Operação"}
              </p>
            )}
            <div className="space-y-1">
              {section.items.map((item) => {
                const isActive =
                  item.href === "/painel"
                    ? pathname === "/painel"
                    : pathname.startsWith(item.href);
                const Icon = item.icon;
                const showAlertPill =
                  item.href.includes("regulatory") && alertCount && alertCount > 0;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={item.label}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "relative flex items-center rounded-[8px] text-[13px] font-medium transition-colors",
                      sidebarCollapsed
                        ? "justify-center px-0 py-3"
                        : "justify-between px-3.5 py-2.5",
                      isActive
                        ? "bg-[#71ae29]/15 text-white before:absolute before:left-0 before:top-1/2 before:h-[18px] before:w-[3px] before:-translate-y-1/2 before:rounded-[2px] before:bg-[#71ae29]"
                        : "text-[#9faec2] hover:bg-white/[0.06] hover:text-white",
                    )}
                  >
                    <div className={cn("flex items-center truncate", sidebarCollapsed ? "gap-0" : "gap-3")}>
                      <Icon
                        className={cn(
                          "shrink-0 transition-colors",
                          sidebarCollapsed ? "h-5 w-5" : "h-[18px] w-[18px]",
                          isActive ? "text-[#d7edb9]" : "text-[#9faec2]",
                        )}
                      />
                      {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                    </div>
                    {!sidebarCollapsed && item.badge && (
                      <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-[#d7eabf] shrink-0">
                        {item.badge}
                      </span>
                    )}
                    {showAlertPill && (
                      <span
                        className={cn(
                          "rounded bg-[#e77769]/20 px-1.5 text-[10px] font-semibold text-[#f2a093]",
                          sidebarCollapsed ? "absolute right-1 top-1 px-1 text-[9px]" : "",
                        )}
                      >
                        {alertCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom: Plan Card + NX4T Official Signature */}
      <div className="mt-auto pt-4">
        {!sidebarCollapsed && planLabel && (
          <div className="mb-4 rounded-[9px] border border-white/15 p-3">
            <div className="flex items-center justify-between text-[12px] font-medium text-[#d9e3ed]">
              <span>Plano {planLabel}</span>
              <span className="text-[10px] tracking-[0.05em] text-[#b9d895]">ATIVO</span>
            </div>
            <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-[#2a3a51]">
              <span className="block h-full w-2/3 rounded-full bg-[#71ae29]" />
            </div>
          </div>
        )}

        <div
          className={cn(
            "flex items-center",
            sidebarCollapsed
              ? "justify-center border-t border-white/15 pt-3.5"
              : "justify-between gap-3 px-2 pt-2",
          )}
        >
          {!sidebarCollapsed ? (
            <>
              <span className="text-[10px] text-[#73859e]">Uma solução</span>
              <Nx4tLogo variant="branca-verde" width={104} />
            </>
          ) : (
            <Nx4tLogo variant="x" width={40} />
          )}
        </div>
      </div>
    </aside>
  );
}
