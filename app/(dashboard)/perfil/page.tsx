import { requireAuth } from "@/lib/auth-helpers";
import { UserService } from "@/lib/services/user.service";
import { ProfileForm } from "@/components/usuarios/profile-form";
import { PageHeader } from "@/components/shared/page-header";
import { ROLE_LABELS } from "@/lib/constants/roles";
import { TIPO_UNIDAD_LABELS } from "@/lib/constants/unidades";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function PerfilPage() {
  const user = await requireAuth();
  const profile = await UserService.getProfile(
    user.id,
    user.condominioId ?? undefined
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mi perfil"
        description={user.email ?? ""}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <ProfileForm
          userId={user.id}
          defaultValues={{
            name: profile?.name ?? "",
            telefono: profile?.telefono ?? "",
            cedula: profile?.cedula ?? "",
          }}
        />

        <div className="space-y-4">
          {profile?.miembros && profile.miembros.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Mis condominios</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {profile.miembros.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-lg border p-3"
                  >
                    <span className="font-medium">{m.condominio.nombre}</span>
                    <Badge variant="secondary">{ROLE_LABELS[m.role]}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {profile?.unidades && profile.unidades.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Mis unidades</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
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
    </div>
  );
}
