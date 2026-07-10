import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/auth-helpers";
import { UnidadService } from "@/lib/services/unidad.service";
import { UserService } from "@/lib/services/user.service";
import { canManageCondominio } from "@/lib/constants/roles";
import { TIPO_UNIDAD_LABELS } from "@/lib/constants/unidades";
import { PageHeader } from "@/components/shared/page-header";
import { AssignResidente } from "@/components/unidades/assign-residente";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MantenimientoService } from "@/lib/services/mantenimiento.service";
import {
  ESTADO_TICKET_LABELS,
  ESTADO_TICKET_VARIANTS,
} from "@/lib/constants/mantenimiento";
import { formatDate } from "@/lib/utils";
import Link from "next/link";

export default async function UnidadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAuth();
  const { id } = await params;

  const unidad = await UnidadService.getById(id, user.role, user.condominioId);
  if (!unidad) notFound();

  const usuarios = user.condominioId
    ? await UserService.listByCondominio(user.condominioId, { pageSize: 100 })
    : { data: [] };

  const historialTickets = await MantenimientoService.historialPorUnidad(
    id,
    user.role,
    user.id,
    user.condominioId
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Unidad ${unidad.codigo}`}
        description={unidad.condominio.nombre}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Detalles</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tipo</span>
              <Badge variant="secondary">
                {TIPO_UNIDAD_LABELS[unidad.tipo]}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Piso</span>
              <span>{unidad.piso ?? "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Área</span>
              <span>{unidad.areaM2 ? `${unidad.areaM2} m²` : "—"}</span>
            </div>
            {unidad.descripcion && (
              <div>
                <span className="text-muted-foreground">Descripción</span>
                <p className="mt-1">{unidad.descripcion}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <AssignResidente
          unidadId={unidad.id}
          residentes={unidad.residentes}
          usuarios={usuarios.data}
          canManage={canManageCondominio(user.role)}
        />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Historial de mantenimiento</CardTitle>
          <Button variant="outline" size="sm" asChild>
            <Link href="/mantenimiento/tickets/nuevo">Reportar problema</Link>
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {historialTickets.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No hay tickets de mantenimiento para esta unidad.
            </p>
          ) : (
            historialTickets.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between rounded-md border p-3 text-sm"
              >
                <div>
                  <p className="font-medium">
                    {t.folio} — {t.titulo}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t.categoria.nombre} · {formatDate(t.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={ESTADO_TICKET_VARIANTS[t.estado] ?? "outline"}>
                    {ESTADO_TICKET_LABELS[t.estado]}
                  </Badge>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/mantenimiento/tickets/${t.id}`}>Ver</Link>
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
