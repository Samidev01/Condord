import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth-helpers";
import prisma from "@/lib/prisma";
import { notDeleted } from "@/lib/services/base";
import { PageHeader } from "@/components/shared/page-header";
import { PagoForm } from "@/components/finanzas/pago-form";

export default async function NuevoPagoPage() {
  const user = await requireRole([Role.SUPER_ADMIN, Role.ADMIN_CONDOMINIO, Role.TESORERO]);
  if (!user.condominioId) redirect("/seleccionar-condominio");

  const [unidades, cargos] = await Promise.all([
    prisma.unidad.findMany({
      where: { condominioId: user.condominioId, ...notDeleted },
      orderBy: { codigo: "asc" },
      select: { id: true, codigo: true },
    }),
    prisma.cargo.findMany({
      where: {
        condominioId: user.condominioId,
        ...notDeleted,
        saldoPendiente: { gt: 0 },
      },
      orderBy: { fechaVencimiento: "asc" },
      take: 100,
      select: {
        id: true,
        concepto: true,
        periodo: true,
        unidad: { select: { codigo: true } },
      },
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader title="Registrar pago" description="Registro manual de pagos" />
      <PagoForm
        unidades={unidades.map((u) => ({ id: u.id, label: u.codigo }))}
        cargos={cargos.map((c) => ({
          id: c.id,
          label: `${c.unidad.codigo} · ${c.concepto} (${c.periodo})`,
        }))}
      />
    </div>
  );
}
