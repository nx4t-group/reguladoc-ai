import { format, subMonths, startOfMonth } from "date-fns";
import { ptBR } from "date-fns/locale";

import { prisma } from "@/lib/prisma";
import { requireTenant } from "@/lib/tenant";
import { isDemo } from "@/lib/environment";
import {
  DashboardClient,
  type DashboardDossierItem,
  type DashboardTrendPoint,
} from "./dashboard-client";

const COMPLETED_STATUSES = ["APPROVED", "aprovado", "REJECTED", "reprovado"];

export default async function DashboardPage() {
  const tenant = await requireTenant();
  const organizationId = tenant.organizationId;
  const showDemoBadge = isDemo();

  const [
    totalDossiers,
    awaitingDocsCount,
    readyForReviewCount,
    blockedDossiersCount,
    awaitingDecisionCount,
    processedDocumentsCount,
    pendingFindingsCount,
    finishedRecentlyCount,
    recentDossiers,
    finishedDossiers,
    priorityDossiers,
    allDossierDates,
  ] = await Promise.all([
    prisma.dossier.count({ where: { organizationId, deletedAt: null } }),
    prisma.dossier.count({
      where: {
        organizationId,
        deletedAt: null,
        status: { in: ["AWAITING_DOCUMENTS", "documentos_pendentes", "DRAFT", "rascunho"] },
      },
    }),
    prisma.dossier.count({
      where: {
        organizationId,
        deletedAt: null,
        status: { in: ["READY_FOR_REVIEW", "em_revisao", "PROCESSING", "processando"] },
      },
    }),
    prisma.dossier.count({
      where: {
        organizationId,
        deletedAt: null,
        OR: [
          { status: "BLOCKED" },
          { alerts: { some: { severity: "critica", status: { in: ["aberto", "confirmado"] } } } },
        ],
      },
    }),
    prisma.dossier.count({
      where: {
        organizationId,
        deletedAt: null,
        status: { in: ["READY_FOR_APPROVAL", "aprovado_com_ressalvas"] },
      },
    }),
    prisma.document.count({
      where: { organizationId, extractionStatus: "concluida" },
    }),
    prisma.validationAlert.count({
      where: { organizationId, status: { in: ["aberto", "confirmado"] } },
    }),
    prisma.dossier.count({
      where: {
        organizationId,
        deletedAt: null,
        status: { in: COMPLETED_STATUSES },
      },
    }),
    prisma.dossier.findMany({
      where: { organizationId, deletedAt: null },
      orderBy: { updatedAt: "desc" },
      take: 15,
      include: {
        assignedTo: { select: { name: true } },
        _count: {
          select: {
            alerts: { where: { severity: "critica", status: { in: ["aberto", "confirmado"] } } },
          },
        },
      },
    }),
    prisma.dossier.findMany({
      where: {
        organizationId,
        deletedAt: null,
        status: { in: ["APPROVED", "aprovado", "aprovado_com_ressalvas", "REJECTED", "reprovado"] },
      },
      select: { createdAt: true, updatedAt: true },
    }),
    prisma.dossier.findMany({
      where: {
        organizationId,
        deletedAt: null,
        status: {
          notIn: ["APPROVED", "aprovado", "REJECTED", "reprovado", "ARCHIVED", "arquivado"],
        },
      },
      orderBy: [{ updatedAt: "asc" }],
      take: 6,
      include: {
        assignedTo: { select: { name: true } },
        _count: {
          select: {
            alerts: { where: { severity: "critica", status: { in: ["aberto", "confirmado"] } } },
          },
        },
      },
    }),
    prisma.dossier.findMany({
      where: { organizationId, deletedAt: null },
      select: { createdAt: true, updatedAt: true, status: true },
    }),
  ]);

  const avgAnalysisDays =
    finishedDossiers.length > 0
      ? finishedDossiers.reduce((sum, d) => sum + (d.updatedAt.getTime() - d.createdAt.getTime()), 0) /
        finishedDossiers.length /
        (1000 * 60 * 60 * 24)
      : null;

  const sortedPriorities = [...priorityDossiers].sort((a, b) => {
    const aBlocked = a.status === "BLOCKED" || a._count.alerts > 0;
    const bBlocked = b.status === "BLOCKED" || b._count.alerts > 0;
    if (aBlocked && !bBlocked) return -1;
    if (!aBlocked && bBlocked) return 1;
    return 0;
  });

  // Agrupamento real dos últimos 6 meses para o gráfico "O ritmo da sua operação"
  const now = new Date();
  const trendPoints: DashboardTrendPoint[] = Array.from({ length: 6 }, (_, i) => {
    const monthDate = startOfMonth(subMonths(now, 5 - i));
    const key = format(monthDate, "yyyy-MM");
    const label = format(monthDate, "MMM", { locale: ptBR });
    const received = allDossierDates.filter(
      (d) => format(d.createdAt, "yyyy-MM") === key,
    ).length;
    const completed = allDossierDates.filter(
      (d) => COMPLETED_STATUSES.includes(d.status) && format(d.updatedAt, "yyyy-MM") === key,
    ).length;
    return {
      label: label.charAt(0).toUpperCase() + label.slice(1).replace(".", ""),
      received,
      completed,
    };
  });

  const mapItem = (d: (typeof recentDossiers)[number]): DashboardDossierItem => ({
    id: d.id,
    internalNumber: d.internalNumber,
    importerName: d.importerName,
    brand: d.brand,
    productName: d.productName,
    status: d.status,
    complianceScore: d.complianceScore,
    assignedToName:
      d.assignedTo?.name === "Analista Demo"
        ? "Analista Teste"
        : (d.assignedTo?.name ?? "Analista Teste"),
    updatedAt: d.updatedAt.toISOString(),
    criticalAlerts: d._count.alerts,
  });

  return (
    <DashboardClient
      showDemoBadge={showDemoBadge}
      totalDossiers={totalDossiers}
      awaitingDocsCount={awaitingDocsCount}
      readyForReviewCount={readyForReviewCount}
      blockedDossiersCount={blockedDossiersCount}
      awaitingDecisionCount={awaitingDecisionCount}
      processedDocumentsCount={processedDocumentsCount}
      pendingFindingsCount={pendingFindingsCount}
      finishedRecentlyCount={finishedRecentlyCount}
      avgAnalysisDays={avgAnalysisDays}
      recentDossiers={recentDossiers.map(mapItem)}
      priorityDossiers={sortedPriorities.map(mapItem)}
      trendPoints={trendPoints}
    />
  );
}
