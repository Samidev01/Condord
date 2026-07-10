import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/shared/page-header";
import { requireAuth } from "@/lib/auth-helpers";
import { canManageAsambleas } from "@/lib/constants/roles";
import { ESTADO_ASAMBLEA_LABELS, ESTADO_ASAMBLEA_VARIANTS } from "@/lib/constants/documentos";
import { AsambleasService } from "@/lib/services/asambleas.service";
import { formatDate } from "@/lib/utils";

export default async function AsambleasPage() {
  const user = await requireAuth();
  if (!user.condominioId) redirect("/seleccionar-condominio");

  const { data: asambleas } = await AsambleasService.listAsambleas(user.role, user.condominioId, {
    pageSize: 50,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Asambleas"
        description="Convocatorias y votación electrónica (Ley 503-19)"
        action={
          canManageAsambleas(user.role) ? (
            <Button asChild>
              <Link href="/asambleas/nuevo">
                <Plus className="mr-2 h-4 w-4" />
                Convocar asamblea
              </Link>
            </Button>
          ) : undefined
        }
      />

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Título</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead>Fecha</TableHead>
            <TableHead>Votaciones</TableHead>
            <TableHead className="text-right">Acción</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {asambleas.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                No hay asambleas programadas
              </TableCell>
            </TableRow>
          ) : (
            asambleas.map((a) => (
              <TableRow key={a.id}>
                <TableCell className="font-medium">{a.titulo}</TableCell>
                <TableCell>
                  <Badge variant={ESTADO_ASAMBLEA_VARIANTS[a.estado] ?? "outline"}>
                    {ESTADO_ASAMBLEA_LABELS[a.estado]}
                  </Badge>
                </TableCell>
                <TableCell>{formatDate(a.fechaProgramada)}</TableCell>
                <TableCell>{a._count.votaciones}</TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/asambleas/${a.id}`}>Ver</Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
