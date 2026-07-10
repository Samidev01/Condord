import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/shared/page-header";
import { requireRole } from "@/lib/auth-helpers";
import { Role } from "@prisma/client";
import { ReportesService } from "@/lib/services/reportes.service";
import { ESTADO_CARGO_LABELS } from "@/lib/constants/finanzas";
import { ESTADO_TICKET_LABELS } from "@/lib/constants/mantenimiento";
import { formatCurrency } from "@/lib/utils";

export default async function ReportesPage() {
  const user = await requireRole([Role.SUPER_ADMIN, Role.ADMIN_CONDOMINIO, Role.TESORERO]);
  if (!user.condominioId) redirect("/seleccionar-condominio");

  const [resumen, morosidad, mantenimiento, ingresosMes] = await Promise.all([
    ReportesService.resumenGeneral(user.condominioId, user.role, user.id),
    ReportesService.morosidad(user.condominioId),
    ReportesService.mantenimiento(user.condominioId),
    ReportesService.ingresosPorMes(user.condominioId),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reportes"
        description="Indicadores y exportaciones del condominio"
        action={
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href="/api/finanzas/reportes/ingresos">Exportar ingresos CSV</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/api/reportes/morosidad">Exportar morosidad CSV</Link>
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader><CardTitle className="text-sm">Unidades</CardTitle></CardHeader>
          <CardContent className="text-2xl font-bold">{resumen.ocupacion.unidades}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Ocupación</CardTitle></CardHeader>
          <CardContent className="text-2xl font-bold">{resumen.ocupacion.tasaOcupacion}%</CardContent>
        </Card>
        {resumen.finanzas && (
          <>
            <Card>
              <CardHeader><CardTitle className="text-sm">Morosidad</CardTitle></CardHeader>
              <CardContent className="text-2xl font-bold text-amber-700">
                {resumen.finanzas.morosidadPorcentaje}%
              </CardContent>
            </Card>
            <Card>
              <CardHeader><CardTitle className="text-sm">Pendiente</CardTitle></CardHeader>
              <CardContent className="text-2xl font-bold">
                {formatCurrency(resumen.finanzas.totalPendiente)}
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Ingresos por mes</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {ingresosMes.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin datos de ingresos.</p>
            ) : (
              ingresosMes.map((m) => (
                <div key={m.periodo} className="flex justify-between text-sm">
                  <span>{m.periodo}</span>
                  <span className="font-medium">{formatCurrency(m.total)}</span>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Mantenimiento por estado</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {mantenimiento.porEstado.map((e) => (
              <div key={e.estado} className="flex justify-between text-sm">
                <span>{ESTADO_TICKET_LABELS[e.estado] ?? e.estado}</span>
                <Badge variant="secondary">{e.total}</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Morosidad por unidad</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Unidad</TableHead>
                <TableHead>Concepto</TableHead>
                <TableHead>Periodo</TableHead>
                <TableHead>Saldo</TableHead>
                <TableHead>Estado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {morosidad.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    Sin cargos pendientes
                  </TableCell>
                </TableRow>
              ) : (
                morosidad.map((m, i) => (
                  <TableRow key={`${m.unidad}-${i}`}>
                    <TableCell>{m.unidad}</TableCell>
                    <TableCell>{m.concepto}</TableCell>
                    <TableCell>{m.periodo}</TableCell>
                    <TableCell>{formatCurrency(m.saldoPendiente)}</TableCell>
                    <TableCell>{ESTADO_CARGO_LABELS[m.estado]}</TableCell>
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
