import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { notDeleted } from "@/lib/services/base";
import { requireRole } from "@/lib/auth-helpers";
import { PageHeader } from "@/components/shared/page-header";
import { TicketForm } from "@/components/mantenimiento/ticket-form";
import { MantenimientoService } from "@/lib/services/mantenimiento.service";

export default async function NuevoTicketPage() {
  const user = await requireRole([
    Role.SUPER_ADMIN,
    Role.ADMIN_CONDOMINIO,
    Role.RESIDENTE,
    Role.PROVEEDOR,
  ]);
  if (!user.condominioId) redirect("/seleccionar-condominio");

  const [categorias, unidades] = await Promise.all([
    MantenimientoService.listCategorias(user.condominioId),
    prisma.unidad.findMany({
      where: { condominioId: user.condominioId, ...notDeleted, isActive: true },
      orderBy: { codigo: "asc" },
      select: { id: true, codigo: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nuevo ticket"
        description="Reporta un problema de mantenimiento"
      />
      <TicketForm
        categorias={categorias.map((c) => ({ id: c.id, label: c.nombre }))}
        unidades={unidades.map((u) => ({ id: u.id, label: u.codigo }))}
      />
    </div>
  );
}
