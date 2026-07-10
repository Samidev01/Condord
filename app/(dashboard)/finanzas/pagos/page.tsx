import Link from "next/link";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/shared/page-header";
import { requireRole } from "@/lib/auth-helpers";
import { FinanzasService } from "@/lib/services/finanzas.service";
import { formatCurrency, formatDate } from "@/lib/utils";
import { METODO_PAGO_LABELS } from "@/lib/constants/finanzas";

export default async function PagosPage() {
  const user = await requireRole([Role.SUPER_ADMIN, Role.ADMIN_CONDOMINIO, Role.TESORERO]);
  if (!user.condominioId) redirect("/seleccionar-condominio");

  const { data: pagos } = await FinanzasService.listPagos(user.role, user.condominioId);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pagos"
        description="Pagos registrados del condominio"
        action={
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href="/api/finanzas/reportes/ingresos">Exportar CSV</Link>
            </Button>
            <Button asChild>
              <Link href="/finanzas/pagos/nuevo">
                <Plus className="mr-2 h-4 w-4" />
                Registrar pago
              </Link>
            </Button>
          </div>
        }
      />

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Fecha</TableHead>
            <TableHead>Unidad</TableHead>
            <TableHead>Cargo</TableHead>
            <TableHead>Método</TableHead>
            <TableHead>Monto</TableHead>
            <TableHead>Referencia</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {pagos.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-muted-foreground">
                No hay pagos registrados
              </TableCell>
            </TableRow>
          ) : (
            pagos.map((p) => (
              <TableRow key={p.id}>
                <TableCell>{formatDate(p.fechaPago)}</TableCell>
                <TableCell>{p.unidad.codigo}</TableCell>
                <TableCell>{p.cargo?.concepto ?? "-"}</TableCell>
                <TableCell>
                  <Badge variant="outline">{METODO_PAGO_LABELS[p.metodo]}</Badge>
                </TableCell>
                <TableCell className="font-medium">{formatCurrency(p.monto)}</TableCell>
                <TableCell>{p.referencia ?? "-"}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
