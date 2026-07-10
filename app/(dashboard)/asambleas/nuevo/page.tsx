import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth-helpers";
import { PageHeader } from "@/components/shared/page-header";
import { AsambleaForm } from "@/components/asambleas/asamblea-form";

export default async function NuevaAsambleaPage() {
  await requireRole([Role.SUPER_ADMIN, Role.ADMIN_CONDOMINIO]);

  return (
    <div className="space-y-6">
      <PageHeader title="Convocar asamblea" description="Nueva asamblea de propietarios" />
      <AsambleaForm />
    </div>
  );
}
