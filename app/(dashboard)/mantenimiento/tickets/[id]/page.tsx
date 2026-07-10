import Link from "next/link";
import { notFound } from "next/navigation";
import { Role } from "@prisma/client";
import { requireRole } from "@/lib/auth-helpers";
import { canManageMaintenance } from "@/lib/constants/roles";
import {
  ACCION_HISTORIAL_LABELS,
  ESTADO_TICKET_LABELS,
  ESTADO_TICKET_VARIANTS,
  PRIORIDAD_TICKET_LABELS,
  PRIORIDAD_TICKET_VARIANTS,
} from "@/lib/constants/mantenimiento";
import { MantenimientoService } from "@/lib/services/mantenimiento.service";
import { formatDate } from "@/lib/utils";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TicketGestion } from "@/components/mantenimiento/ticket-gestion";
import { TicketComentariosForm } from "@/components/mantenimiento/ticket-comentarios";

export default async function TicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireRole([
    Role.SUPER_ADMIN,
    Role.ADMIN_CONDOMINIO,
    Role.RESIDENTE,
    Role.PROVEEDOR,
  ]);
  const { id } = await params;

  const ticket = await MantenimientoService.getTicketById(
    id,
    user.role,
    user.id,
    user.condominioId
  );
  if (!ticket) notFound();

  const proveedores = user.condominioId
    ? await MantenimientoService.listProveedores(user.condominioId)
    : [];

  const isAdmin = canManageMaintenance(user.role);
  const isAssignedProvider =
    user.role === Role.PROVEEDOR && ticket.asignadoAId === user.id;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${ticket.folio} — ${ticket.titulo}`}
        description={`Reportado el ${formatDate(ticket.fechaApertura)}`}
        action={
          <Button variant="outline" asChild>
            <Link href="/mantenimiento">Volver</Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Detalle del problema</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <p>{ticket.descripcion}</p>
              <div className="flex flex-wrap gap-2">
                <Badge variant={ESTADO_TICKET_VARIANTS[ticket.estado]}>
                  {ESTADO_TICKET_LABELS[ticket.estado]}
                </Badge>
                <Badge variant={PRIORIDAD_TICKET_VARIANTS[ticket.prioridad]}>
                  {PRIORIDAD_TICKET_LABELS[ticket.prioridad]}
                </Badge>
                <Badge variant="outline">{ticket.categoria.nombre}</Badge>
              </div>
              {ticket.solucion && (
                <div>
                  <p className="font-medium">Solución</p>
                  <p className="text-muted-foreground">{ticket.solucion}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Comentarios</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {ticket.comentarios.length === 0 ? (
                <p className="text-sm text-muted-foreground">Sin comentarios aún.</p>
              ) : (
                ticket.comentarios.map((c) => (
                  <div key={c.id} className="rounded-md border p-3 text-sm">
                    <div className="mb-1 flex items-center justify-between">
                      <span className="font-medium">{c.user.name ?? c.user.email}</span>
                      <span className="text-xs text-muted-foreground">
                        {formatDate(c.createdAt)}
                      </span>
                    </div>
                    <p>{c.contenido}</p>
                    {c.esInterno && (
                      <Badge variant="outline" className="mt-2">
                        Interno
                      </Badge>
                    )}
                  </div>
                ))
              )}
              <TicketComentariosForm ticketId={ticket.id} canPostInternal={isAdmin} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Información</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Unidad</span>
                <span>{ticket.unidad?.codigo ?? "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Ubicación</span>
                <span>{ticket.ubicacion ?? "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Reportado por</span>
                <span>{ticket.reportadoPor.name ?? ticket.reportadoPor.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Asignado a</span>
                <span>{ticket.asignadoA?.name ?? "Sin asignar"}</span>
              </div>
            </CardContent>
          </Card>

          <TicketGestion
            ticketId={ticket.id}
            estado={ticket.estado}
            prioridad={ticket.prioridad}
            asignadoAId={ticket.asignadoAId}
            proveedores={proveedores.map((p) => ({
              id: p.id,
              label: p.name ?? p.email,
            }))}
            canManage={isAdmin}
            isAssignedProvider={isAssignedProvider}
          />

          <Card>
            <CardHeader>
              <CardTitle>Historial</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {ticket.historial.length === 0 ? (
                <p className="text-sm text-muted-foreground">Sin historial.</p>
              ) : (
                ticket.historial.map((h) => (
                  <div key={h.id} className="border-l-2 border-muted pl-3 text-sm">
                    <p className="font-medium">
                      {ACCION_HISTORIAL_LABELS[h.accion] ?? h.accion}
                    </p>
                    {h.detalle && (
                      <p className="text-muted-foreground">{h.detalle}</p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {formatDate(h.createdAt)}
                      {h.user?.name ? ` · ${h.user.name}` : ""}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
