import { requireRole } from "@/lib/auth-helpers";
import { Role } from "@prisma/client";
import { InviteUserForm } from "@/components/usuarios/invite-user-form";
import { PageHeader } from "@/components/shared/page-header";
import { redirect } from "next/navigation";

export default async function InvitarUsuarioPage() {
  const user = await requireRole([Role.SUPER_ADMIN, Role.ADMIN_CONDOMINIO]);

  if (!user.condominioId) {
    redirect("/seleccionar-condominio");
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Invitar usuario"
        description="Agrega un nuevo miembro al condominio"
      />
      <InviteUserForm condominioId={user.condominioId} />
    </div>
  );
}
