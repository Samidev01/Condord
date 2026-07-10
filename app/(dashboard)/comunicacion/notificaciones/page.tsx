import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/shared/page-header";
import { requireAuth } from "@/lib/auth-helpers";
import { TIPO_NOTIFICACION_LABELS } from "@/lib/constants/comunicacion";
import { ComunicacionService } from "@/lib/services/comunicacion.service";
import { NotificacionesLista } from "@/components/comunicacion/notificaciones-lista";

export default async function NotificacionesPage() {
  const user = await requireAuth();
  if (!user.condominioId) redirect("/seleccionar-condominio");

  const { data: notificaciones } = await ComunicacionService.listNotificaciones(
    user.id,
    user.condominioId,
    { pageSize: 50 }
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notificaciones"
        description="Tus alertas y avisos del condominio"
        action={
          <Button variant="outline" asChild>
            <Link href="/comunicacion">Volver</Link>
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {notificaciones.filter((n) => !n.leida).length > 0 && (
          <Badge>{notificaciones.filter((n) => !n.leida).length} sin leer</Badge>
        )}
      </div>

      <NotificacionesLista
        notificaciones={notificaciones.map((n) => ({
          ...n,
          createdAt: n.createdAt,
          tipo: TIPO_NOTIFICACION_LABELS[n.tipo] ?? n.tipo,
        }))}
      />
    </div>
  );
}
