import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth-helpers";
import { PageHeader } from "@/components/shared/page-header";
import { AnuncioForm } from "@/components/comunicacion/anuncio-form";

export default async function NuevoAnuncioPage() {
  await requireRole([Role.SUPER_ADMIN, Role.ADMIN_CONDOMINIO]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Nuevo anuncio"
        description="Publica un comunicado para el condominio"
      />
      <AnuncioForm />
    </div>
  );
}
