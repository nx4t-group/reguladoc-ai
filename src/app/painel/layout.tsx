import { PLAN_LABELS, type Plan } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { requireTenant } from "@/lib/tenant";
import { AppShell } from "@/components/layout/app-shell";
import type { TopbarNotification } from "@/components/layout/topbar";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const tenant = await requireTenant();

  const [organization, criticalAlerts] = await Promise.all([
    prisma.organization.findUnique({ where: { id: tenant.organizationId } }),
    prisma.validationAlert.findMany({
      where: { organizationId: tenant.organizationId, severity: "critica", status: "aberto" },
      include: { dossier: { select: { internalNumber: true } } },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
  ]);

  const notifications: TopbarNotification[] = criticalAlerts.map((alert) => ({
    id: alert.id,
    title: alert.title,
    dossierId: alert.dossierId,
    dossierInternalNumber: alert.dossier.internalNumber,
    severity: alert.severity as TopbarNotification["severity"],
  }));

  return (
    <AppShell
      role={tenant.role}
      planLabel={PLAN_LABELS[(organization?.plan ?? "starter") as Plan]}
      name={tenant.name}
      email={tenant.email}
      avatarUrl={tenant.avatarUrl}
      organizationName={tenant.organizationName}
      notifications={notifications}
    >
      {children}
    </AppShell>
  );
}
