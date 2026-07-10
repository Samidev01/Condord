import Link from "next/link";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { Plus, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/shared/page-header";
import { requireRole } from "@/lib/auth-helpers";
import { canManageMaintenance } from "@/lib/constants/roles";
import {
  ESTADO_TICKET_LABELS,
  ESTADO_TICKET_VARIANTS,
  PRIORIDAD_TICKET_LABELS,
  PRIORIDAD_TICKET_VARIANTS,
} from "@/lib/constants/mantenimiento";
import { MantenimientoService } from "@/lib/services/mantenimiento.service";
import { formatDate } from "@/lib/utils";

export default async function MantenimientoPage() {
  const user = await requireRole([
    Role.SUPER_ADMIN,
    Role.ADMIN_CONDOMINIO,
    Role.RESIDENTE,
    Role.PROVEEDOR,
  ]);
  if (!user.condominioId) redirect("/seleccionar-condominio");

  const [dashboard, { data: tickets }] = await Promise.all([
    MantenimientoService.dashboard(user.role, user.id, user.condominioId),
    MantenimientoService.listTickets(user.role, user.id, user.condominioId, {
      pageSize: 20,
    }),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mantenimiento"
        description="Tickets, categorías e historial por unidad"
        action={
          <div className="flex gap-2">
            {canManageMaintenance(user.role) && (
              <Button variant="outline" asChild>
                <Link href="/mantenimiento/categorias">Categorías</Link>
              </Button>
            )}
            <Button asChild>
              <Link href="/mantenimiento/tickets/nuevo">
                <Plus className="mr-2 h-4 w-4" />
                Nuevo ticket
              </Link>
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Abiertos</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">{dashboard.abiertos}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">En progreso</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">{dashboard.enProgreso}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Resueltos / cerrados</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">{dashboard.resueltos}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Urgentes activos</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold text-destructive">
            {dashboard.urgentes}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Wrench className="h-5 w-5" />
            Tickets recientes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Folio</TableHead>
                <TableHead>Título</TableHead>
                <TableHead>Categoría</TableHead>
                <TableHead>Unidad</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Prioridad</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead className="text-right">Acción</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tickets.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-muted-foreground">
                    No hay tickets registrados
                  </TableCell>
                </TableRow>
              ) : (
                tickets.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="font-mono text-sm">{t.folio}</TableCell>
                    <TableCell className="font-medium">{t.titulo}</TableCell>
                    <TableCell>{t.categoria.nombre}</TableCell>
                    <TableCell>{t.unidad?.codigo ?? t.ubicacion ?? "—"}</TableCell>
                    <TableCell>
                      <Badge variant={ESTADO_TICKET_VARIANTS[t.estado] ?? "outline"}>
                        {ESTADO_TICKET_LABELS[t.estado]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={PRIORIDAD_TICKET_VARIANTS[t.prioridad] ?? "outline"}>
                        {PRIORIDAD_TICKET_LABELS[t.prioridad]}
                      </Badge>
                    </TableCell>
                    <TableCell>{formatDate(t.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/mantenimiento/tickets/${t.id}`}>Ver</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
