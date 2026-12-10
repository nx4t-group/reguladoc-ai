"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Bell, LogOut, Menu, Moon, RotateCcw, Search, Settings, Sparkles, Sun } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useVisualTheme } from "@/components/providers/visual-theme-provider";
import { ROLE_LABELS, SEVERITY_BADGE, SEVERITY_LABELS, type AlertSeverity, type Role } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { MobileNav } from "./mobile-nav";

export interface TopbarNotification {
  id: string;
  title: string;
  dossierId: string;
  dossierInternalNumber: string;
  severity: AlertSeverity;
}

interface SearchResult {
  id: string;
  internalNumber: string;
  importerName: string;
  brand: string;
  productName: string;
  status: string;
}

const ROLE_AVATARS: Record<string, string> = {
  gestor: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
  admin: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
  analista: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80",
};

export function Topbar({
  name,
  email,
  role,
  avatarUrl,
  organizationName,
  notifications,
}: {
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string | null;
  organizationName: string;
  notifications: TopbarNotification[];
}) {
  const router = useRouter();
  const {
    identity,
    colorMode,
    sidebarCollapsed,
    toggleColorMode,
    toggleIdentity,
    toggleSidebarCollapsed,
  } = useVisualTheme();
  const isNx4t = identity === "nx4t";

  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<SearchResult[]>([]);
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }
    setLoading(true);
    const timeout = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.dossiers ?? []);
        setOpen(true);
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(timeout);
  }, [query]);

  const cleanName = name.replace(/demo/gi, "Teste");
  const cleanOrgName = organizationName.replace(/demo/gi, "Teste");
  const photoUrl =
    avatarUrl ||
    ROLE_AVATARS[role] ||
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80";

  return (
    <header
      className={cn(
        "z-30 flex items-center justify-between px-3 sm:px-6 lg:px-8 pt-[env(safe-area-inset-top)] transition-colors",
        isNx4t
          ? "sticky top-0 min-h-[60px] sm:h-[72px] border-b border-[#e5e9ef] dark:border-[#2a3a50] bg-white dark:bg-[#131f30]"
          : "relative min-h-[60px] sm:h-16 border-b border-stone-200 bg-white shadow-xs",
      )}
    >
      <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0 max-w-xl">
        {isNx4t && (
          <button
            type="button"
            onClick={toggleSidebarCollapsed}
            aria-label={sidebarCollapsed ? "Expandir menu" : "Recolher menu"}
            title={sidebarCollapsed ? "Expandir menu" : "Recolher menu"}
            className="hidden lg:inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[#e5eaf1] dark:border-[#2a3a50] bg-white dark:bg-[#131f30] text-[#667b97] dark:text-[#a6b4c8] hover:bg-[#f0f4f9] dark:hover:bg-[#1d2d43] transition cursor-pointer"
          >
            <Menu className="h-[18px] w-[18px]" />
          </button>
        )}

        <MobileNav role={role} />

        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <div className="relative w-full">
              <Search
                className={cn(
                  "pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2",
                  isNx4t ? "text-[#9aa3af]" : "text-stone-400",
                )}
              />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => results.length > 0 && setOpen(true)}
                placeholder="Buscar dossiê, importador ou vinho…"
                className={cn(
                  "w-full pl-9 sm:pl-10 pr-3 sm:pr-12 py-2 rounded-lg text-sm transition",
                  isNx4t
                    ? "border-[#e5e9ef] dark:border-[#35475f] bg-[#f8fafc] dark:bg-[#0e1929] text-[#1c293a] dark:text-[#e5edf7] placeholder:text-[#99a2ae] focus:bg-white dark:focus:bg-[#0e1929] focus:ring-1 focus:ring-[#082652] dark:focus:ring-[#a1d16b] focus:border-[#082652] dark:focus:border-[#a1d16b]"
                    : "border-stone-200 placeholder-stone-400 bg-stone-50/70 focus:bg-white focus:ring-1 focus:ring-bordeaux-800 focus:border-bordeaux-800",
                )}
              />
              <div className="hidden sm:flex absolute inset-y-0 right-0 pr-3 items-center pointer-events-none">
                <kbd
                  className={cn(
                    "text-[10px] font-sans font-medium px-1.5 py-0.5 rounded",
                    isNx4t
                      ? "bg-[#eef1f5] dark:bg-[#24364c] text-[#6b7686] dark:text-[#a6b4c8]"
                      : "bg-stone-200/80 text-stone-500",
                  )}
                >
                  ⌘K
                </kbd>
              </div>
            </div>
          </PopoverTrigger>
          <PopoverContent
            align="start"
            className={cn(
              "w-[calc(100vw-1.5rem)] sm:w-[460px] max-w-[460px] p-2 rounded-xl shadow-lg",
              isNx4t
                ? "bg-white dark:bg-[#131f30] border-[#e5e9ef] dark:border-[#2a3a50]"
                : "bg-white border-stone-200",
            )}
          >
            {loading && <p className="px-3 py-2 text-sm text-muted-foreground">Buscando documentos e lotes…</p>}
            {!loading && results.length === 0 && query.trim().length >= 2 && (
              <p className="px-3 py-2 text-sm text-muted-foreground">Nenhum dossiê encontrado para a busca.</p>
            )}
            {!loading &&
              results.map((r) => (
                <Link
                  key={r.id}
                  href={`/painel/dossiers/${r.id}`}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "block rounded-lg px-3 py-2 text-sm transition",
                    isNx4t ? "hover:bg-[#f5f7fa] dark:hover:bg-[#1d2d43]" : "hover:bg-stone-50",
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-foreground tracking-tight">{r.internalNumber}</span>
                    <Badge variant="outline" className="text-[10px] uppercase font-semibold">{r.status}</Badge>
                  </div>
                  <p className="text-xs text-foreground/80 font-medium mt-0.5">{r.brand} · {r.productName}</p>
                  <p className="text-[11px] text-muted-foreground">{r.importerName}</p>
                </Link>
              ))}
          </PopoverContent>
        </Popover>
      </div>

      {/* Ações do Cabeçalho & Perfil */}
      <div className="flex items-center gap-1.5 sm:gap-3 ml-2 sm:ml-4 shrink-0">
        {/* Alternador de Tema Claro/Escuro (no modo NX4T) */}
        {isNx4t && (
          <button
            type="button"
            onClick={toggleColorMode}
            aria-label={colorMode === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}
            title={colorMode === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}
            className="grid h-10 w-10 place-items-center rounded-[10px] border border-[#e5e9ef] dark:border-[#2a3a50] bg-transparent text-[#1c293a] dark:text-[#e5edf7] hover:bg-[#eef1f5] dark:hover:bg-[#1d2d43] transition cursor-pointer"
          >
            {colorMode === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
          </button>
        )}

        {/* Notificações */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className={cn(
                "relative p-2 rounded-lg transition cursor-pointer",
                isNx4t
                  ? "text-[#6b7686] dark:text-[#a6b4c8] hover:text-[#1c293a] dark:hover:text-white hover:bg-[#eef1f5] dark:hover:bg-[#1d2d43]"
                  : "text-stone-500 hover:text-stone-800 hover:bg-stone-100",
              )}
              aria-label="Notificações"
            >
              <Bell className="h-5 w-5" />
              {notifications.length > 0 && (
                <span
                  className={cn(
                    "absolute top-1.5 right-1.5 w-2 h-2 rounded-full ring-2",
                    isNx4t
                      ? "bg-[#d96d54] ring-white dark:ring-[#131f30]"
                      : "bg-bordeaux-700 ring-white",
                  )}
                />
              )}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className={cn(
              "w-80 p-2 rounded-xl shadow-lg",
              isNx4t
                ? "bg-white dark:bg-[#131f30] border-[#e5e9ef] dark:border-[#2a3a50]"
                : "bg-white border-stone-200",
            )}
          >
            <DropdownMenuLabel className="text-xs font-semibold uppercase tracking-wider">
              Alertas Críticos Regulatórios
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {notifications.length === 0 && (
              <p className="px-2 py-3 text-xs text-muted-foreground text-center">Nenhum alerta crítico pendente.</p>
            )}
            {notifications.map((n) => (
              <DropdownMenuItem
                key={n.id}
                onClick={() => router.push(`/painel/dossiers/${n.dossierId}/review`)}
                className="cursor-pointer rounded-lg p-2"
              >
                <div className="flex w-full items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold leading-snug">{n.title}</p>
                    <p className="text-[11px] text-muted-foreground font-semibold mt-0.5">{n.dossierInternalNumber}</p>
                  </div>
                  <Badge variant={SEVERITY_BADGE[n.severity]}>{SEVERITY_LABELS[n.severity]}</Badge>
                </div>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className={cn("h-6 w-px hidden sm:block", isNx4t ? "bg-[#e5e9ef] dark:bg-[#2a3a50]" : "bg-stone-200")} />

        {/* Perfil com Foto no Cabeçalho */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <div className="flex items-center gap-3 cursor-pointer group">
              <div
                className={cn(
                  "relative w-9 h-9 rounded-full overflow-hidden border shadow-xs flex-shrink-0",
                  isNx4t
                    ? "border-[#e5e9ef] dark:border-[#35475f] bg-[#eaf0e2] dark:bg-[#24364c]"
                    : "border-stone-200 bg-stone-100 ring-2 ring-stone-100",
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photoUrl}
                  alt={cleanName}
                  className="w-full h-full object-cover"
                />
                <span
                  className={cn(
                    "absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-1.5",
                    isNx4t
                      ? "bg-[#71ae29] ring-white dark:ring-[#131f30]"
                      : "bg-emerald-500 ring-white",
                  )}
                />
              </div>
              <div className="text-left hidden sm:block">
                <div
                  className={cn(
                    "text-sm font-semibold leading-none transition-colors",
                    isNx4t
                      ? "text-[#1c293a] dark:text-[#e5edf7] group-hover:text-[#082652] dark:group-hover:text-[#a1d16b]"
                      : "text-stone-800 group-hover:text-bordeaux-800",
                  )}
                >
                  {cleanName}
                </div>
                <div className={cn("text-[11px] mt-1 font-medium", isNx4t ? "text-[#8a93a0] dark:text-[#a6b4c8]" : "text-stone-500")}>
                  {ROLE_LABELS[role]}
                </div>
              </div>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className={cn(
              "w-64 rounded-xl shadow-lg p-1.5",
              isNx4t
                ? "bg-white dark:bg-[#131f30] border-[#e5e9ef] dark:border-[#2a3a50]"
                : "bg-white border-stone-200",
            )}
          >
            <DropdownMenuLabel className="px-3 py-2">
              <div className="flex items-center gap-2.5 mb-2">
                <div className="w-10 h-10 rounded-full overflow-hidden border border-border shadow-xs flex-shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photoUrl} alt={cleanName} className="w-full h-full object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm leading-tight truncate">{cleanName}</p>
                  <p className="text-xs text-muted-foreground font-normal truncate">{email}</p>
                </div>
              </div>
              <p
                className={cn(
                  "text-[11px] font-semibold px-2 py-0.5 rounded border inline-block",
                  isNx4t
                    ? "text-[#082652] dark:text-[#a1d16b] bg-[#eef3ff] dark:bg-[#203d32] border-[#d7e8d9] dark:border-[#2a3a50]"
                    : "text-bordeaux-800 bg-bordeaux-50 border-bordeaux-200/60",
                )}
              >
                {cleanOrgName} • {ROLE_LABELS[role]}
              </p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild className="cursor-pointer rounded-lg px-3 py-2 text-xs">
              <Link href="/painel/settings">
                <Settings className="mr-2 h-4 w-4 text-muted-foreground" /> Configurações
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={toggleIdentity}
              className="cursor-pointer rounded-lg px-3 py-2 text-xs"
            >
              {isNx4t ? (
                <>
                  <RotateCcw className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span>Voltar ao visual anterior</span>
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4 text-[#71ae29]" />
                  <span>Usar novo visual NX4T</span>
                </>
              )}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="cursor-pointer rounded-lg px-3 py-2 text-xs text-rose-700 dark:text-[#ffaaa8] hover:bg-rose-50 dark:hover:bg-[#42252e]"
            >
              <LogOut className="mr-2 h-4 w-4" /> Sair do Sistema
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
