import { requireSuperAdmin } from "@/lib/auth-helpers";
import { CondominioForm } from "@/components/condominios/condominio-form";
import { PageHeader } from "@/components/shared/page-header";

export default async function NuevoCondominioPage() {
  await requireSuperAdmin();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nuevo condominio"
        description="Registra un nuevo condominio en el sistema"
      />
      <CondominioForm mode="create" />
    </div>
  );
}
