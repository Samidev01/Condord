import Link from "next/link";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { requireRole } from "@/lib/auth-helpers";
import { FinanzasService } from "@/lib/services/finanzas.service";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function FinanzasPage() {
  const user = await requireRole([Role.SUPER_ADMIN, Role.ADMIN_CONDOMINIO, Role.TESORERO]);
  if (!user.condominioId) redirect("/seleccionar-condominio");

  const data = await FinanzasService.dashboard(user.condominioId);
  const resumen = data.resumen;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Finanzas"
        description="Resumen financiero del condominio"
        action={
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href="/finanzas/cuotas">Cuotas</Link>
            </Button>
            <Button asChild>
              <Link href="/finanzas/pagos">Pagos</Link>
            </Button>
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Total facturado</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            {formatCurrency(resumen.totalFacturado)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total cobrado</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold text-green-700">
            {formatCurrency(resumen.totalPagado)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total pendiente</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold text-amber-700">
            {formatCurrency(resumen.totalPendiente)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Intereses por mora</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            {formatCurrency(resumen.totalIntereses)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Cargos vencidos</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">{resumen.cargosVencidos}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Morosidad</CardTitle>
            <CardDescription>Porcentaje del total facturado</CardDescription>
          </CardHeader>
          <CardContent className="text-2xl font-bold">{resumen.morosidadPorcentaje}%</CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Últimos pagos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {data.ultimosPagos.length === 0 ? (
            <p className="text-sm text-muted-foreground">No hay pagos registrados.</p>
          ) : (
            data.ultimosPagos.map((p) => (
              <div key={p.fechaPago.toISOString() + p.monto} className="flex items-center justify-between rounded-md border p-3">
                <div>
                  <p className="font-medium">{formatCurrency(p.monto)}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(p.fechaPago)}</p>
                </div>
                <span className="text-xs text-muted-foreground">Pago registrado</span>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
