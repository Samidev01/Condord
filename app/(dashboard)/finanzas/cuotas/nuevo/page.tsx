import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth-helpers";
import { PageHeader } from "@/components/shared/page-header";
import { CuotaForm } from "@/components/finanzas/cuota-form";

export default async function NuevaCuotaPage() {
  await requireRole([Role.SUPER_ADMIN, Role.ADMIN_CONDOMINIO, Role.TESORERO]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nueva cuota"
        description="Crea una cuota para las unidades del condominio"
      />
      <CuotaForm />
    </div>
  );
}
