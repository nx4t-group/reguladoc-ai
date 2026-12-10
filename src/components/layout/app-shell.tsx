"use client";

import * as React from "react";
import { Info } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Role } from "@/lib/constants";
import { Nx4tLogo } from "@/components/brand/reguladoc-brand";
import { useVisualTheme } from "@/components/providers/visual-theme-provider";
import { Sidebar } from "./sidebar";
import { Topbar, type TopbarNotification } from "./topbar";

interface AppShellProps {
  role: Role;
  planLabel: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
  organizationName: string;
  notifications: TopbarNotification[];
  children: React.ReactNode;
}

export function AppShell({
  role,
  planLabel,
  name,
  email,
  avatarUrl,
  organizationName,
  notifications,
  children,
}: AppShellProps) {
  const { identity, colorMode, sidebarCollapsed } = useVisualTheme();
  const isNx4t = identity === "nx4t";

  return (
    <div
      className={cn(
        "min-h-screen antialiased print:bg-white print:bg-none print:min-h-0",
        isNx4t
          ? "bg-[#f5f7fa] text-[#1c293a] dark:bg-[#0b1220] dark:text-[#e5edf7]"
          : "craft-bg text-slate-800",
      )}
    >
      <div className="no-print contents">
        <Sidebar
          role={role}
          planLabel={planLabel}
          organizationName={organizationName}
          alertCount={notifications.length}
        />
      </div>

      <div
        className={cn(
          "flex min-h-[100dvh] min-w-0 flex-col transition-[padding] duration-200 print:pl-0 print:min-h-0",
          isNx4t ? (sidebarCollapsed ? "lg:pl-[80px]" : "lg:pl-[260px]") : "lg:pl-72",
        )}
      >
        <div className="no-print contents">
          <Topbar
            name={name}
            email={email}
            role={role}
            avatarUrl={avatarUrl}
            organizationName={organizationName}
            notifications={notifications}
          />
        </div>

        <main className="flex-1 min-w-0 px-3.5 py-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-6 lg:px-10 lg:py-8 print:p-0 print:m-0 print:bg-white">
          <div className="mx-auto w-full max-w-[1600px] print:max-w-none print:p-0">
            {children}

            {isNx4t && (
              <footer className="no-print mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#e5e9ef] dark:border-[#2a3a50] pt-5 text-[11px] text-[#7d8b9d] dark:text-[#a6b4c8]">
                <span className="flex items-center gap-4">
                  <Nx4tLogo
                    variant={colorMode === "dark" ? "branca-verde" : "azul-verde"}
                    width={96}
                  />
                  <span>© 2026 · RegulaDoc AI</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Info className="h-3.5 w-3.5 shrink-0" />
                  <span>Apoio à decisão regulatória · supervisão humana obrigatória</span>
                </span>
              </footer>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
