import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/auth-helpers";
import { CondominioService } from "@/lib/services/condominio.service";
import { CondominioForm } from "@/components/condominios/condominio-form";
import { PageHeader } from "@/components/shared/page-header";
import { canManageCondominio, isSuperAdmin } from "@/lib/constants/roles";

export default async function EditarCondominioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAuth();
  const { id } = await params;

  if (!canManageCondominio(user.role)) notFound();
  if (!isSuperAdmin(user.role) && user.condominioId !== id) notFound();

  const condominio = await CondominioService.getById(id);
  if (!condominio) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={condominio.nombre}
        description="Editar información del condominio"
      />
      <CondominioForm
        mode="edit"
        condominioId={id}
        defaultValues={{
          nombre: condominio.nombre,
          slug: condominio.slug,
          rnc: condominio.rnc ?? undefined,
          direccion: condominio.direccion,
          ciudad: condominio.ciudad,
          provincia: condominio.provincia,
          telefono: condominio.telefono ?? undefined,
          email: condominio.email ?? undefined,
          descripcion: condominio.descripcion ?? undefined,
          tasaInteresMoratorio: condominio.tasaInteresMoratorio,
          diasGraciaMoratorio: condominio.diasGraciaMoratorio,
        }}
      />
    </div>
  );
}
