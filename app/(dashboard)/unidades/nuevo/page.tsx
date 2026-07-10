import { requireAuth } from "@/lib/auth-helpers";
import { UnidadForm } from "@/components/unidades/unidad-form";
import { PageHeader } from "@/components/shared/page-header";
import { canManageCondominio } from "@/lib/constants/roles";
import { redirect } from "next/navigation";

export default async function NuevaUnidadPage() {
  const user = await requireAuth();
  if (!canManageCondominio(user.role)) redirect("/dashboard");
  if (!user.condominioId) redirect("/seleccionar-condominio");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nueva unidad"
        description="Registra una nueva unidad en el condominio"
      />
      <UnidadForm />
    </div>
  );
}
