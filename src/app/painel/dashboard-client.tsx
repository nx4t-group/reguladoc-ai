"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileCheck,
  FileSearch,
  FileText,
  Folder,
  Hourglass,
  Paperclip,
  Plus,
  Search,
  ShieldAlert,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

import { useVisualTheme } from "@/components/providers/visual-theme-provider";

export interface DashboardDossierItem {
  id: string;
  internalNumber: string;
  importerName: string;
  brand: string | null;
  productName: string | null;
  status: string;
  complianceScore: number | null;
  assignedToName: string;
  updatedAt: string;
  criticalAlerts: number;
}

export interface DashboardTrendPoint {
  label: string;
  received: number;
  completed: number;
}

export interface DashboardClientProps {
  showDemoBadge: boolean;
  totalDossiers: number;
  awaitingDocsCount: number;
  readyForReviewCount: number;
  blockedDossiersCount: number;
  awaitingDecisionCount: number;
  processedDocumentsCount: number;
  pendingFindingsCount: number;
  finishedRecentlyCount: number;
  avgAnalysisDays: number | null;
  recentDossiers: DashboardDossierItem[];
  priorityDossiers: DashboardDossierItem[];
  trendPoints: DashboardTrendPoint[];
}

function classifyStatus(d: DashboardDossierItem) {
  const isBlocked = d.status === "BLOCKED" || d.criticalAlerts > 0;
  const isApproved = d.status === "APPROVED" || d.status === "aprovado" || d.status === "REJECTED" || d.status === "reprovado";
  const isPending =
    d.status === "READY_FOR_APPROVAL" ||
    d.status === "aprovado_com_ressalvas" ||
    d.status === "AWAITING_DOCUMENTS" ||
    d.status === "documentos_pendentes" ||
    d.status === "DRAFT" ||
    d.status === "rascunho";

  if (isBlocked) return "critico" as const;
  if (isApproved) return "concluido" as const;
  if (isPending) return "pendente" as const;
  return "analise" as const;
}

function TrendChartSvg({ points }: { points: DashboardTrendPoint[] }) {
  const width = 560;
  const height = 175;
  const padL = 26;
  const padR = 14;
  const padT = 14;
  const padB = 26;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const maxVal = Math.max(
    4,
    ...points.map((p) => Math.max(p.received, p.completed)),
  );
  const yTicks = [0, Math.ceil(maxVal / 2), maxVal];

  const getX = (idx: number) =>
    points.length <= 1 ? padL + plotW / 2 : padL + (idx / (points.length - 1)) * plotW;
  const getY = (val: number) => padT + plotH - (val / maxVal) * plotH;

  const receivedPath = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${getX(i).toFixed(1)} ${getY(p.received).toFixed(1)}`)
    .join(" ");
  const completedPath = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${getX(i).toFixed(1)} ${getY(p.completed).toFixed(1)}`)
    .join(" ");

  const completedArea =
    points.length > 0
      ? `${completedPath} L${getX(points.length - 1).toFixed(1)} ${(padT + plotH).toFixed(1)} L${getX(0).toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
      : "";

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-[180px] overflow-visible"
      role="img"
      aria-label="Evolução de dossiês recebidos e concluídos"
    >
      <defs>
        <linearGradient id="nx4t-area-green" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#729d4f" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#729d4f" stopOpacity="0.0" />
        </linearGradient>
      </defs>

      {yTicks.map((t) => {
        const y = getY(t);
        return (
          <g key={t}>
            <line
              x1={padL}
              x2={width - padR}
              y1={y}
              y2={y}
              className="stroke-[#edf0f4] dark:stroke-[#2c3a4f]"
              strokeWidth="1"
            />
            <text
              x={padL - 8}
              y={y + 3}
              textAnchor="end"
              className="fill-[#95a0af] dark:fill-[#b4c2d6] text-[10px]"
            >
              {t}
            </text>
          </g>
        );
      })}

      {completedArea && <path d={completedArea} fill="url(#nx4t-area-green)" />}
      {receivedPath && (
        <path
          d={receivedPath}
          fill="none"
          stroke="#809ab9"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {completedPath && (
        <path
          d={completedPath}
          fill="none"
          stroke="#729d4f"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {points.map((p, i) => (
        <g key={p.label}>
          <circle
            cx={getX(i)}
            cy={getY(p.received)}
            r="3"
            className="fill-white dark:fill-[#131f30]"
            stroke="#809ab9"
            strokeWidth="1.8"
          />
          <circle
            cx={getX(i)}
            cy={getY(p.completed)}
            r="3.2"
            className="fill-white dark:fill-[#131f30]"
            stroke="#729d4f"
            strokeWidth="2"
          />
          <text
            x={getX(i)}
            y={height - 6}
            textAnchor="middle"
            className="fill-[#95a0af] dark:fill-[#b4c2d6] text-[10px]"
          >
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function DashboardClient(props: DashboardClientProps) {
  const { identity } = useVisualTheme();
  const [tab, setTab] = React.useState<"all" | "pendente" | "analise" | "concluido">("all");
  const [search, setSearch] = React.useState("");

  if (identity === "classic") {
    return <ClassicDashboard {...props} />;
  }

  const {
    showDemoBadge,
    totalDossiers,
    awaitingDocsCount,
    readyForReviewCount,
    blockedDossiersCount,
    awaitingDecisionCount,
    processedDocumentsCount,
    finishedRecentlyCount,
    avgAnalysisDays,
    recentDossiers,
    priorityDossiers,
    trendPoints,
  } = props;

  const pendingTotal = awaitingDocsCount + awaitingDecisionCount + readyForReviewCount;
  const donePercentage =
    totalDossiers > 0 ? Math.round((finishedRecentlyCount / totalDossiers) * 100) : 0;

  const filteredDossiers = recentDossiers.filter((d) => {
    const kind = classifyStatus(d);
    if (tab === "pendente" && kind !== "pendente" && kind !== "critico") return false;
    if (tab === "analise" && kind !== "analise") return false;
    if (tab === "concluido" && kind !== "concluido") return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hay = `${d.internalNumber} ${d.importerName} ${d.brand ?? ""} ${d.productName ?? ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* ── PAGE HEADING (Layout/index.html) ── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#83909e] dark:text-[#a6b4c8] mb-1.5">
            PAINEL OPERACIONAL
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[26px] sm:text-[28px] font-semibold tracking-[-0.03em] leading-tight text-[#1c293a] dark:text-[#e5edf7]">
              Visão geral
            </h1>
            {showDemoBadge && (
              <span className="rounded-[5px] border border-[#e7eaf0] dark:border-[#2a3a50] bg-white dark:bg-[#131f30] px-2 py-0.5 text-[10px] font-semibold tracking-[0.04em] text-[#7b8797] dark:text-[#a6b4c8]">
                AMBIENTE DE TESTE
              </span>
            )}
          </div>
          <p className="mt-1 text-[13px] text-[#6b7686] dark:text-[#a6b4c8]">
            Acompanhe sua operação. Priorize o que precisa de você.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/painel/dossiers"
            className="inline-flex h-[40px] items-center gap-2 rounded-[8px] border border-[#e5e9ef] dark:border-[#2a3a50] bg-white dark:bg-[#131f30] px-3.5 text-[12px] font-semibold text-[#4b5769] dark:text-[#e5edf7] hover:bg-[#f5f7fa] dark:hover:bg-[#1d2d43] transition"
          >
            <span>Todos os dossiês</span>
          </Link>
          <Link
            href="/painel/dossiers/new"
            className="inline-flex h-[40px] items-center gap-2 rounded-[8px] bg-[#082652] hover:bg-[#123966] dark:bg-[#a1d16b] dark:hover:bg-[#b0de7d] px-4 text-[12px] font-semibold text-white dark:text-[#102018] shadow-[0_2px_4px_rgba(8,38,82,0.12)] transition"
          >
            <Plus className="h-4 w-4" />
            <span>Novo dossiê</span>
          </Link>
        </div>
      </div>

      {/* ── 4 METRICS CARDS (Layout/index.html) ── */}
      <section aria-label="Indicadores da operação" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* 1. Dossiês no período */}
        <Link
          href="/painel/dossiers"
          className="group rounded-[14px] border border-[#e5e9ef] dark:border-[#2a3a50] bg-white dark:bg-[#131f30] p-4 sm:p-5 transition hover:border-[#cbd5e1] dark:hover:border-[#3a4f6b]"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[12px] sm:text-[13px] font-medium text-[#6c7787] dark:text-[#a6b4c8]">
              Dossiês ativos
            </h2>
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-[#f3f5f8] dark:bg-[#24364c] text-[#7e8da2] dark:text-[#bed0e7]">
              <Folder className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <span className="text-[30px] sm:text-[33px] font-semibold leading-tight tracking-[-0.03em] tabular-nums text-[#1c293a] dark:text-[#e5edf7]">
              {totalDossiers}
            </span>
            <svg className="hidden sm:block h-[29px] w-[72px] opacity-85 shrink-0" viewBox="0 0 80 30" aria-hidden="true">
              <path d="m1 25 9-4 10 1 8-8 9 3 10-6 8 1 11-9 12-2" stroke="#91a3bd" strokeWidth="1.7" fill="none" />
            </svg>
          </div>
          <p className="mt-2 text-[11px] text-[#87909e] dark:text-[#a6b4c8]">
            Todos os processos da organização
          </p>
        </Link>

        {/* 2. Em revisão / aguardando decisão */}
        <Link
          href="/painel/dossiers?filter=in_review"
          className="group rounded-[14px] border border-[#e5e9ef] dark:border-[#2a3a50] bg-white dark:bg-[#131f30] p-4 sm:p-5 transition hover:border-[#cbd5e1] dark:hover:border-[#3a4f6b]"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[12px] sm:text-[13px] font-medium text-[#6c7787] dark:text-[#a6b4c8]">
              Em revisão / decisão
            </h2>
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-[#fff5e5] dark:bg-[#3d3222] text-[#ad853a] dark:text-[#efc579]">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <span className="text-[30px] sm:text-[33px] font-semibold leading-tight tracking-[-0.03em] tabular-nums text-[#1c293a] dark:text-[#e5edf7]">
              {pendingTotal}
            </span>
            <svg className="hidden sm:block h-[29px] w-[72px] opacity-85 shrink-0" viewBox="0 0 80 30" aria-hidden="true">
              <path d="m1 19 10 2 9-7 10 2 9-5 10 4 9-1 10-7 10 2" stroke="#cdb574" strokeWidth="1.7" fill="none" />
            </svg>
          </div>
          <p className="mt-2 text-[11px] text-[#87909e] dark:text-[#a6b4c8]">
            {readyForReviewCount} prontos para revisão técnica
          </p>
        </Link>

        {/* 3. Alertas críticos / bloqueados */}
        <Link
          href="/painel/dossiers?filter=blocked"
          className="group rounded-[14px] border border-[#e5e9ef] dark:border-[#2a3a50] bg-white dark:bg-[#131f30] p-4 sm:p-5 transition hover:border-[#cbd5e1] dark:hover:border-[#3a4f6b]"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[12px] sm:text-[13px] font-medium text-[#6c7787] dark:text-[#a6b4c8]">
              Alertas críticos
            </h2>
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-[#fff1ee] dark:bg-[#42252e] text-[#cd7769] dark:text-[#ffaaa8]">
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <span className="text-[30px] sm:text-[33px] font-semibold leading-tight tracking-[-0.03em] tabular-nums text-[#1c293a] dark:text-[#e5edf7]">
              {blockedDossiersCount}
            </span>
            <svg className="hidden sm:block h-[29px] w-[72px] opacity-85 shrink-0" viewBox="0 0 80 30" aria-hidden="true">
              <path d="m1 20 12 1 8-10 11 5 10-3 9 7 10-1 17 2" stroke="#d59783" strokeWidth="1.7" fill="none" />
            </svg>
          </div>
          <p className="mt-2 text-[11px] text-[#87909e] dark:text-[#a6b4c8]">
            Dossiês que precisam de atenção
          </p>
        </Link>

        {/* 4. Dossiês concluídos */}
        <Link
          href="/painel/dossiers?filter=approved"
          className="group rounded-[14px] border border-[#e5e9ef] dark:border-[#2a3a50] bg-white dark:bg-[#131f30] p-4 sm:p-5 transition hover:border-[#cbd5e1] dark:hover:border-[#3a4f6b]"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[12px] sm:text-[13px] font-medium text-[#6c7787] dark:text-[#a6b4c8]">
              Dossiês concluídos
            </h2>
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-[#f0f7ed] dark:bg-[#203d32] text-[#5d8c47] dark:text-[#a1d7a4]">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <span className="text-[30px] sm:text-[33px] font-semibold leading-tight tracking-[-0.03em] tabular-nums text-[#1c293a] dark:text-[#e5edf7]">
              {finishedRecentlyCount}
            </span>
            <svg className="hidden sm:block h-[29px] w-[72px] opacity-85 shrink-0" viewBox="0 0 80 30" aria-hidden="true">
              <path d="m1 27 9-6 10 2 10-8 9 1 10-7 10 1 8-7 11-2" stroke="#90b172" strokeWidth="1.7" fill="none" />
            </svg>
          </div>
          <p className="mt-2 text-[11px] text-[#87909e] dark:text-[#a6b4c8]">
            <strong className="font-semibold text-[#256b47] dark:text-[#a1d7a4]">
              {donePercentage}% do total
            </strong>{" "}
            com revisão finalizada
          </p>
        </Link>
      </section>

      {/* ── ANALYSIS ROW: RITMO + SUA ATENÇÃO AGORA (Layout/index.html) ── */}
      <section
        aria-label="Evolução e prioridades"
        className="grid grid-cols-1 xl:grid-cols-[1.75fr_1fr] gap-5"
      >
        {/* Esquerda: O ritmo da sua operação */}
        <article className="flex flex-col rounded-[14px] border border-[#e5e9ef] dark:border-[#2a3a50] bg-white dark:bg-[#131f30] overflow-hidden">
          <div className="flex items-start justify-between gap-3 px-5 pt-5">
            <div>
              <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-[#1c293a] dark:text-[#e5edf7]">
                O ritmo da sua operação
              </h2>
              <p className="mt-0.5 text-[12px] text-[#8a93a0] dark:text-[#a6b4c8]">
                Entrada de dossiês e conclusões ao longo do período
              </p>
            </div>
            <span className="rounded-[6px] bg-[#edf6ef] dark:bg-[#203d32] px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#256b47] dark:text-[#a1d7a4]">
              VINHOS
            </span>
          </div>

          <div className="flex items-center gap-4 px-5 pt-4 text-[11px] text-[#7f8a99] dark:text-[#a6b4c8]">
            <span className="flex items-center gap-1.5">
              <i className="inline-block h-2 w-2 rounded-full bg-[#729d4f]" />
              Concluídos
            </span>
            <span className="flex items-center gap-1.5">
              <i className="inline-block h-2 w-2 rounded-full bg-[#809ab9]" />
              Recebidos
            </span>
          </div>

          <div className="px-4 pt-2 flex-1">
            <TrendChartSvg points={trendPoints} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#f0f2f5] dark:border-[#2a3a50] px-5 py-3 text-[11px] text-[#8894a2] dark:text-[#a6b4c8]">
            <span>
              Tempo médio:{" "}
              <strong className="font-semibold text-[#1c293a] dark:text-[#e5edf7]">
                {avgAnalysisDays == null || avgAnalysisDays < 1
                  ? "< 1 dia"
                  : `${avgAnalysisDays.toFixed(1)} dias`}
              </strong>{" "}
              · {processedDocumentsCount} arquivos processados
            </span>
            <Link
              href="/painel/reports"
              className="inline-flex items-center gap-1 font-semibold text-[#082652] dark:text-[#a1d16b] hover:underline"
            >
              <span>Ver relatórios</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </article>

        {/* Direita: Sua atenção agora */}
        <article className="flex flex-col rounded-[14px] border border-[#e5e9ef] dark:border-[#2a3a50] bg-white dark:bg-[#131f30] overflow-hidden">
          <div className="flex items-start justify-between gap-3 px-5 pt-5">
            <div>
              <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-[#1c293a] dark:text-[#e5edf7]">
                Sua atenção agora
              </h2>
              <p className="mt-0.5 text-[12px] text-[#8a93a0] dark:text-[#a6b4c8]">
                Pendências que impactam a operação
              </p>
            </div>
            <span className="grid min-w-[24px] h-[24px] place-items-center rounded-[6px] bg-[#fff0ef] dark:bg-[#42252e] px-1.5 text-[11px] font-semibold text-[#b83a3f] dark:text-[#ffaaa8]">
              {priorityDossiers.length}
            </span>
          </div>

          <div className="flex-1 divide-y divide-[#edf0f4] dark:divide-[#2a3a50] px-5 pt-2">
            {priorityDossiers.length === 0 ? (
              <div className="py-10 text-center text-[13px] text-[#7e8998] dark:text-[#a6b4c8]">
                Nenhuma pendência crítica no momento.
              </div>
            ) : (
              priorityDossiers.slice(0, 4).map((d) => {
                const isBlocked = d.status === "BLOCKED" || d.criticalAlerts > 0;
                return (
                  <Link
                    key={d.id}
                    href={`/painel/dossiers/${d.id}`}
                    className="flex items-center gap-3 py-3.5 transition hover:opacity-80"
                  >
                    <span
                      className={
                        isBlocked
                          ? "grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-[#fff1ef] dark:bg-[#42252e] text-[#bb6a5d] dark:text-[#ffaaa8]"
                          : "grid h-8 w-8 shrink-0 place-items-center rounded-[8px] bg-[#fff5e5] dark:bg-[#3d3222] text-[#ad853a] dark:text-[#efc579]"
                      }
                    >
                      {isBlocked ? (
                        <AlertTriangle className="h-4 w-4" />
                      ) : (
                        <Clock className="h-4 w-4" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <strong className="block truncate text-[13px] font-semibold text-[#3f4b5e] dark:text-[#e5edf7]">
                        {d.internalNumber} · {d.brand || d.importerName}
                      </strong>
                      <small className="block truncate text-[11px] text-[#8d95a1] dark:text-[#a6b4c8]">
                        {isBlocked
                          ? `${d.criticalAlerts > 0 ? `${d.criticalAlerts} bloqueio(s)` : "Bloqueio crítico"} · ${d.importerName}`
                          : `Pronto para revisão · ${d.importerName}`}
                      </small>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-[#abb2bb]" />
                  </Link>
                );
              })
            )}
          </div>

          <div className="border-t border-[#f0f2f5] dark:border-[#2a3a50] px-5 py-3">
            <Link
              href="/painel/dossiers?filter=blocked"
              className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#082652] dark:text-[#a1d16b] hover:underline"
            >
              <span>Ver todos os alertas</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </article>
      </section>

      {/* ── SEUS DOSSIÊS PANEL (Layout/index.html) ── */}
      <section
        aria-labelledby="dossier-title"
        className="rounded-[14px] border border-[#e5e9ef] dark:border-[#2a3a50] bg-white dark:bg-[#131f30] overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 pb-4">
          <div>
            <h2
              id="dossier-title"
              className="flex items-center gap-2 text-[16px] font-semibold text-[#1c293a] dark:text-[#e5edf7]"
            >
              <span>Seus dossiês</span>
              <span className="rounded-[5px] border border-[#e5e9ef] dark:border-[#35475f] bg-[#f8fafc] dark:bg-[#24364c] px-1.5 py-0.5 text-[11px] font-medium text-[#6b7686] dark:text-[#bed0e7]">
                {totalDossiers}
              </span>
            </h2>
            <p className="mt-0.5 text-[12px] text-[#87929e] dark:text-[#a6b4c8]">
              Acompanhe cada processo, do recebimento à conclusão.
            </p>
          </div>

          <Link
            href="/painel/dossiers"
            className="inline-flex h-[34px] items-center gap-1.5 rounded-[8px] border border-[#e5e9ef] dark:border-[#2a3a50] bg-white dark:bg-[#131f30] px-3 text-[12px] font-semibold text-[#4b5769] dark:text-[#e5edf7] hover:bg-[#f5f7fa] dark:hover:bg-[#1d2d43] transition"
          >
            <span>Lista completa</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-5 overflow-x-auto border-b border-[#e5e9ef] dark:border-[#2a3a50] px-5">
          {[
            { id: "all" as const, label: "Todos", count: recentDossiers.length },
            { id: "pendente" as const, label: "Atenção / Decisão", count: priorityDossiers.length },
            { id: "analise" as const, label: "Em análise" },
            { id: "concluido" as const, label: "Concluídos" },
          ].map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`relative flex items-center gap-1.5 whitespace-nowrap pb-3 pt-1 text-[12px] transition cursor-pointer ${
                  active
                    ? "font-semibold text-[#082652] dark:text-[#a1d16b] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[#082652] dark:after:bg-[#a1d16b]"
                    : "text-[#8a93a0] dark:text-[#a6b4c8] hover:text-[#1c293a] dark:hover:text-white"
                }`}
              >
                <span>{t.label}</span>
                {t.count !== undefined && (
                  <span
                    className={`rounded-[4px] px-1.5 py-0.5 text-[10px] ${
                      active
                        ? "bg-[#edf5ec] dark:bg-[#203d32] text-[#256b47] dark:text-[#a1d7a4]"
                        : "bg-[#f0f3f6] dark:bg-[#24364c] text-[#8a96a5] dark:text-[#bed0e7]"
                    }`}
                  >
                    {t.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2.5 px-5 py-3.5">
          <label className="relative flex-1 min-w-[200px] max-w-[360px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9aa3af]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar dossiê, produto ou importador…"
              className="h-[38px] w-full rounded-[8px] border border-[#e5e9ef] dark:border-[#35475f] bg-white dark:bg-[#0e1929] pl-9 pr-3 text-[12px] text-[#1c293a] dark:text-[#e5edf7] placeholder:text-[#99a2ae] focus:border-[#082652] dark:focus:border-[#a1d16b] focus:outline-none"
            />
          </label>
        </div>

        {/* Data Grid */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[12px]">
            <thead>
              <tr className="border-y border-[#edf0f4] dark:border-[#2a3a50] bg-[#f9fafc] dark:bg-[#19273b] text-[11px] font-medium text-[#8c96a4] dark:text-[#b5c4d8]">
                <th className="py-2.5 pl-5 pr-3">Dossiê / produto</th>
                <th className="py-2.5 px-3">Importador</th>
                <th className="py-2.5 px-3">Situação</th>
                <th className="py-2.5 px-3">Score de revisão</th>
                <th className="py-2.5 px-3 hidden sm:table-cell">Atualização</th>
                <th className="py-2.5 pl-3 pr-5 text-right">
                  <span className="sr-only">Abrir</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf0f4] dark:divide-[#2a3a50]">
              {filteredDossiers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[13px] text-[#8190a0] dark:text-[#a6b4c8]">
                    Nenhum dossiê encontrado para o filtro atual.
                  </td>
                </tr>
              ) : (
                filteredDossiers.map((d) => {
                  const kind = classifyStatus(d);
                  const score = d.complianceScore ?? (kind === "critico" ? 58 : kind === "concluido" ? 96 : 84);
                  const scoreTone =
                    score >= 85
                      ? { text: "text-[#256b47] dark:text-[#a1d7a4]", bar: "bg-[#82ac5e]" }
                      : score >= 70
                        ? { text: "text-[#ad974e] dark:text-[#efc579]", bar: "bg-[#ccb56c]" }
                        : { text: "text-[#c7846c] dark:text-[#ffaaa8]", bar: "bg-[#d49a81]" };

                  return (
                    <tr
                      key={d.id}
                      className="transition hover:bg-[#fcfdfb] dark:hover:bg-[#1d2d43]"
                    >
                      <td className="py-3.5 pl-5 pr-3">
                        <div className="flex items-center gap-3">
                          <span className="hidden sm:grid h-9 w-8 shrink-0 place-items-center rounded-[7px] border border-[#e8ebee] dark:border-[#35475f] bg-[#f8faf6] dark:bg-[#24364c] text-[#8da17b] dark:text-[#bed0e7]">
                            <FileText className="h-4 w-4" />
                          </span>
                          <div className="min-w-0">
                            <Link
                              href={`/painel/dossiers/${d.id}`}
                              className="block font-semibold text-[13px] text-[#49586a] dark:text-[#e5edf7] hover:text-[#082652] dark:hover:text-[#a1d16b] hover:underline"
                            >
                              {d.internalNumber}
                            </Link>
                            <small className="block truncate max-w-[220px] text-[11px] text-[#9ca5b2] dark:text-[#a6b4c8]">
                              {d.brand || "—"} · {d.productName || "Vinho Fino"}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 text-[12px] text-[#68778b] dark:text-[#a6b4c8] max-w-[180px] truncate">
                        {d.importerName}
                      </td>

                      <td className="py-3.5 px-3 whitespace-nowrap">
                        {kind === "critico" ? (
                          <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#fff0ef] dark:bg-[#42252e] px-2 py-1 text-[11px] font-semibold text-[#b83a3f] dark:text-[#ffaaa8]">
                            <AlertTriangle className="h-3 w-3" />
                            Bloqueado
                          </span>
                        ) : kind === "concluido" ? (
                          <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#edf6ef] dark:bg-[#203d32] px-2 py-1 text-[11px] font-semibold text-[#256b47] dark:text-[#a1d7a4]">
                            <CheckCircle2 className="h-3 w-3" />
                            Concluído
                          </span>
                        ) : kind === "pendente" ? (
                          <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#fff5e5] dark:bg-[#3d3222] px-2 py-1 text-[11px] font-semibold text-[#9b650d] dark:text-[#efc579]">
                            <Clock className="h-3 w-3" />
                            Aguardando
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-[6px] bg-[#eef3ff] dark:bg-[#1e3455] px-2 py-1 text-[11px] font-semibold text-[#3d68b4] dark:text-[#a5c5ff]">
                            <FileSearch className="h-3 w-3" />
                            Em revisão
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-3">
                        <div className={`flex items-center gap-2 text-[12px] font-semibold tabular-nums ${scoreTone.text}`}>
                          <span className="h-1 w-[46px] overflow-hidden rounded-full bg-[#edf0f3] dark:bg-[#304158]">
                            <span
                              className={`block h-full rounded-full ${scoreTone.bar}`}
                              style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
                            />
                          </span>
                          <span>{score}%</span>
                        </div>
                      </td>

                      <td className="py-3.5 px-3 hidden sm:table-cell whitespace-nowrap text-[11px] text-[#9ba4b0] dark:text-[#a6b4c8]">
                        {formatDistanceToNow(new Date(d.updatedAt), { addSuffix: true, locale: ptBR })}
                      </td>

                      <td className="py-3.5 pl-3 pr-5 text-right">
                        <Link
                          href={`/painel/dossiers/${d.id}`}
                          aria-label={`Abrir dossiê ${d.internalNumber}`}
                          className="inline-grid h-7 w-7 place-items-center rounded-md text-[#9ba7b3] hover:bg-[#eef1f5] dark:hover:bg-[#24364c] hover:text-[#1c293a] dark:hover:text-white transition"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e5e9ef] dark:border-[#2a3a50] bg-white dark:bg-[#131f30] px-5 py-3 text-[11px] text-[#99a3af] dark:text-[#a6b4c8]">
          <span>
            Mostrando <strong className="text-[#49586a] dark:text-[#e5edf7]">{filteredDossiers.length}</strong> de{" "}
            <strong className="text-[#49586a] dark:text-[#e5edf7]">{totalDossiers}</strong> dossiês
          </span>
          <span>Score é um indicador de revisão, não uma aprovação automática.</span>
        </div>
      </section>
    </div>
  );
}

/* ── FALLBACK CLÁSSICO (WINE CRAFT EDITORIAL) ── */
function ClassicDashboard({
  showDemoBadge,
  totalDossiers,
  awaitingDocsCount,
  readyForReviewCount,
  blockedDossiersCount,
  awaitingDecisionCount,
  processedDocumentsCount,
  pendingFindingsCount,
  finishedRecentlyCount,
  avgAnalysisDays,
  recentDossiers,
  priorityDossiers,
}: DashboardClientProps) {
  const attentionCount = awaitingDocsCount + readyForReviewCount + blockedDossiersCount + awaitingDecisionCount;

  return (
    <div className="space-y-7">
      <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-serif font-bold tracking-tight text-stone-900">Painel Operacional</h1>
            <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-stone-200/80 text-stone-700 border border-stone-300">
              Safra • Importação
            </span>
            {showDemoBadge && (
              <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-100 text-amber-800 border border-amber-300">
                Ambiente de Teste
              </span>
            )}
          </div>
          <p className="text-sm text-stone-600 mt-1 font-normal">
            <span className="font-semibold text-bordeaux-800">
              {attentionCount} {attentionCount === 1 ? "processo precisa" : "processos precisam"}
            </span>{" "}
            da sua atenção regulatória ou conferência técnica hoje.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/painel/dossiers/new"
            className="px-4 py-2 text-xs font-semibold text-white bg-bordeaux-800 hover:bg-bordeaux-900 rounded-lg shadow-sm hover:shadow transition flex items-center gap-2 border border-bordeaux-700"
          >
            <Plus className="w-4 h-4 text-white" />
            Novo Dossiê
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Link href="/painel/dossiers?filter=awaiting_docs" className="card-craft rounded-xl p-5 block">
          <div className="flex items-center justify-between">
            <span className="text-3xl font-bold font-serif text-amber-700">{awaitingDocsCount}</span>
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center">
              <Hourglass className="w-5 h-5" />
            </div>
          </div>
          <h3 className="mt-3 text-sm font-semibold text-stone-800">Aguardando documentos</h3>
          <p className="text-xs text-stone-500 mt-0.5">Certificado de Análise / Origem pendentes</p>
        </Link>

        <Link href="/painel/dossiers?filter=in_review" className="card-craft rounded-xl p-5 block">
          <div className="flex items-center justify-between">
            <span className="text-3xl font-bold font-serif text-leaf-700">{readyForReviewCount}</span>
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-leaf-700 border border-leaf-200 flex items-center justify-center">
              <FileSearch className="w-5 h-5" />
            </div>
          </div>
          <h3 className="mt-3 text-sm font-semibold text-stone-800">Prontos para revisão</h3>
          <p className="text-xs text-stone-500 mt-0.5">15 regras do motor validadas</p>
        </Link>

        <Link href="/painel/dossiers?filter=blocked" className="card-craft rounded-xl p-5 block border-l-4 border-l-bordeaux-800">
          <div className="flex items-center justify-between">
            <span className="text-3xl font-bold font-serif text-bordeaux-800">{blockedDossiersCount}</span>
            <div className="w-10 h-10 rounded-lg bg-rose-50 text-bordeaux-800 border border-rose-200 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5" />
            </div>
          </div>
          <h3 className="mt-3 text-sm font-semibold text-stone-800">Bloqueados</h3>
          <p className="text-xs text-stone-500 mt-0.5">Divergências analíticas ou rotulagem</p>
        </Link>

        <Link href="/painel/dossiers?filter=ready_approval" className="card-craft rounded-xl p-5 block">
          <div className="flex items-center justify-between">
            <span className="text-3xl font-bold font-serif text-stone-700">{awaitingDecisionCount}</span>
            <div className="w-10 h-10 rounded-lg bg-stone-100 text-stone-500 border border-stone-200 flex items-center justify-center">
              <FileCheck className="w-5 h-5" />
            </div>
          </div>
          <h3 className="mt-3 text-sm font-semibold text-stone-800">Aguardando decisão</h3>
          <p className="text-xs text-stone-500 mt-0.5">Pareceres emitidos aguardando assinatura</p>
        </Link>
      </section>

      <section className="bg-white/90 border border-stone-200 rounded-xl px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 shadow-sm text-xs">
        <div className="flex items-center gap-2 text-stone-600">
          <Clock className="w-4 h-4 text-stone-400" />
          <span>Tempo médio:</span>
          <strong className="text-stone-900">
            {avgAnalysisDays == null || avgAnalysisDays < 1 ? "< 1 dia" : `${avgAnalysisDays.toFixed(1)} dias`}
          </strong>
        </div>
        <div className="flex items-center gap-2 text-stone-600">
          <FileText className="w-4 h-4 text-stone-400" />
          <span>Documentos processados:</span>
          <strong className="text-stone-900">{processedDocumentsCount} arquivos</strong>
        </div>
        <div className="flex items-center gap-2 text-stone-600">
          <AlertTriangle className="w-4 h-4 text-bordeaux-700" />
          <span>Apontamentos pendentes:</span>
          <strong className="text-bordeaux-800">{pendingFindingsCount}</strong>
        </div>
        <div className="flex items-center gap-2 text-stone-600">
          <CheckCircle2 className="w-4 h-4 text-leaf-600" />
          <span>Concluídos:</span>
          <strong className="text-stone-900">{finishedRecentlyCount}</strong>
        </div>
      </section>

      {priorityDossiers.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-stone-900">Prioridades de hoje</h2>
          {priorityDossiers.map((d) => {
            const isBlocked = d.status === "BLOCKED" || d.criticalAlerts > 0;
            const isAwaitingDocs = d.status === "AWAITING_DOCUMENTS" || d.status === "documentos_pendentes" || d.status === "DRAFT";
            return (
              <article
                key={d.id}
                className={`card-craft rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 border-l-4 ${
                  isBlocked ? "border-l-rose-700" : isAwaitingDocs ? "border-l-amber-500" : "border-l-leaf-600"
                }`}
              >
                <div>
                  <div className="font-bold text-sm text-stone-900">{d.internalNumber}</div>
                  <p className="text-xs text-stone-600">
                    <strong>{d.importerName}</strong> {d.brand ? `— ${d.brand}` : ""} {d.productName ? `• ${d.productName}` : ""}
                  </p>
                </div>
                <Link
                  href={`/painel/dossiers/${d.id}`}
                  className="px-4 py-2 text-xs font-semibold text-white bg-bordeaux-800 hover:bg-bordeaux-900 rounded-lg inline-flex items-center gap-1.5"
                >
                  {isAwaitingDocs ? <Paperclip className="w-3.5 h-3.5" /> : null}
                  <span>{isBlocked ? "Tratar bloqueios" : isAwaitingDocs ? "Anexar documentos" : "Revisar apontamentos"}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </article>
            );
          })}
        </section>
      )}

      <section className="card-craft rounded-xl overflow-hidden border border-stone-200">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-stone-100/80 border-b border-stone-200 text-stone-600 font-semibold uppercase text-[10px]">
                <th className="py-3 px-4">Dossiê</th>
                <th className="py-3 px-4">Importador</th>
                <th className="py-3 px-4">Produto</th>
                <th className="py-3 px-4 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200/70 bg-white">
              {recentDossiers.map((d) => (
                <tr key={d.id} className="hover:bg-stone-50/70">
                  <td className="py-3 px-4 font-bold text-stone-900">
                    <Link href={`/painel/dossiers/${d.id}`} className="hover:underline">
                      {d.internalNumber}
                    </Link>
                  </td>
                  <td className="py-3 px-4 text-stone-700">{d.importerName}</td>
                  <td className="py-3 px-4 text-stone-600">{d.brand || "—"} • {d.productName || "Vinho"}</td>
                  <td className="py-3 px-4 text-right">
                    <Link href={`/painel/dossiers/${d.id}`} className="text-bordeaux-800 font-semibold hover:underline">
                      Abrir →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 bg-stone-50 border-t border-stone-200 text-xs text-stone-500">
          Mostrando {recentDossiers.length} de {totalDossiers} dossiês
        </div>
      </section>
    </div>
  );
}
