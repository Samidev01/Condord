import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/auth-helpers";
import { UserService } from "@/lib/services/user.service";
import { canManageCondominio } from "@/lib/constants/roles";
import { ROLE_LABELS } from "@/lib/constants/roles";
import { TIPO_UNIDAD_LABELS } from "@/lib/constants/unidades";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function UsuarioDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAuth();
  const { id } = await params;

  const isSelf = user.id === id;
  if (!isSelf && !canManageCondominio(user.role)) notFound();

  const profile = await UserService.getProfile(
    id,
    user.condominioId ?? undefined
  );
  if (!profile) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={profile.name ?? "Usuario"}
        description={profile.email}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Información personal</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Correo</span>
              <span>{profile.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Teléfono</span>
              <span>{profile.telefono ?? "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Cédula</span>
              <span>{profile.cedula ?? "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Estado</span>
              <Badge variant={profile.isActive ? "success" : "destructive"}>
                {profile.isActive ? "Activo" : "Inactivo"}
              </Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Roles en condominios</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {profile.miembros.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin membresías</p>
            ) : (
              profile.miembros.map((m) => (
                <div
                  key={m.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <span>{m.condominio.nombre}</span>
                  <Badge variant="secondary">{ROLE_LABELS[m.role]}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {profile.unidades.length > 0 && (
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Unidades asignadas</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-2 sm:grid-cols-2">
              {profile.unidades.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <span className="font-medium">{u.unidad.codigo}</span>
                  <Badge variant="outline">
                    {TIPO_UNIDAD_LABELS[u.unidad.tipo]}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
