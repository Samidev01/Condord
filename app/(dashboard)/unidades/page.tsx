import Link from "next/link";
import { Plus } from "lucide-react";
import { requireAuth } from "@/lib/auth-helpers";
import { UnidadService } from "@/lib/services/unidad.service";
import { canManageCondominio } from "@/lib/constants/roles";
import { TIPO_UNIDAD_LABELS } from "@/lib/constants/unidades";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/shared/page-header";
import { redirect } from "next/navigation";

export default async function UnidadesPage() {
  const user = await requireAuth();

  if (!user.condominioId && !canManageCondominio(user.role)) {
    redirect("/seleccionar-condominio");
  }

  const tenantId = user.condominioId;
  if (!tenantId) {
    return (
      <div className="space-y-6">
        <PageHeader title="Unidades" description="Selecciona un condominio primero" />
        <Button asChild>
          <Link href="/seleccionar-condominio">Seleccionar condominio</Link>
        </Button>
      </div>
    );
  }

  const { data: unidades } = await UnidadService.list(user.role, tenantId);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Unidades"
        description="Apartamentos, villas, locales y parqueos"
        action={
          canManageCondominio(user.role) ? (
            <Button asChild>
              <Link href="/unidades/nuevo">
                <Plus className="mr-2 h-4 w-4" />
                Nueva unidad
              </Link>
            </Button>
          ) : undefined
        }
      />

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Código</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Piso</TableHead>
            <TableHead>Área m²</TableHead>
            <TableHead>Residentes</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {unidades.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-muted-foreground">
                No hay unidades registradas
              </TableCell>
            </TableRow>
          ) : (
            unidades.map((u) => {
              const unidad = u as {
                id: string;
                codigo: string;
                tipo: string;
                piso: number | null;
                areaM2: number | null;
                _count: { residentes: number };
              };
              return (
                <TableRow key={unidad.id}>
                  <TableCell className="font-medium">{unidad.codigo}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {TIPO_UNIDAD_LABELS[unidad.tipo] ?? unidad.tipo}
                    </Badge>
                  </TableCell>
                  <TableCell>{unidad.piso ?? "—"}</TableCell>
                  <TableCell>{unidad.areaM2 ?? "—"}</TableCell>
                  <TableCell>{unidad._count.residentes}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/unidades/${unidad.id}`}>Ver</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
