import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth-helpers";
import { PageHeader } from "@/components/shared/page-header";
import { DocumentoForm } from "@/components/documentos/documento-form";

export default async function NuevoDocumentoPage() {
  await requireRole([Role.SUPER_ADMIN, Role.ADMIN_CONDOMINIO]);

  return (
    <div className="space-y-6">
      <PageHeader title="Subir documento" description="Agrega un archivo al repositorio" />
      <DocumentoForm />
    </div>
  );
}
