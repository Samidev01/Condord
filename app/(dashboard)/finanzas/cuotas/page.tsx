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
import { TIPO_CUOTA_LABELS } from "@/lib/constants/finanzas";
import { GenerarCargos } from "@/components/finanzas/generar-cargos";

export default async function CuotasPage() {
  const user = await requireRole([Role.SUPER_ADMIN, Role.ADMIN_CONDOMINIO, Role.TESORERO]);
  if (!user.condominioId) redirect("/seleccionar-condominio");

  const { data: cuotas } = await FinanzasService.listCuotas(user.role, user.condominioId);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cuotas"
        description="Cuotas ordinarias y extraordinarias"
        action={
          <Button asChild>
            <Link href="/finanzas/cuotas/nuevo">
              <Plus className="mr-2 h-4 w-4" />
              Nueva cuota
            </Link>
          </Button>
        }
      />

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Monto</TableHead>
            <TableHead>Vence</TableHead>
            <TableHead>Inicio</TableHead>
            <TableHead>Generar cargos</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {cuotas.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-muted-foreground">
                No hay cuotas registradas
              </TableCell>
            </TableRow>
          ) : (
            cuotas.map((cuota) => (
              <TableRow key={cuota.id}>
                <TableCell className="font-medium">{cuota.nombre}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{TIPO_CUOTA_LABELS[cuota.tipo]}</Badge>
                </TableCell>
                <TableCell>{formatCurrency(cuota.monto, cuota.moneda)}</TableCell>
                <TableCell>Día {cuota.diaVencimiento}</TableCell>
                <TableCell>{formatDate(cuota.fechaInicio)}</TableCell>
                <TableCell>
                  <GenerarCargos cuotaId={cuota.id} />
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
