import Link from "next/link";
import { Role } from "@prisma/client";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/shared/page-header";
import { requireRole } from "@/lib/auth-helpers";
import { MantenimientoService } from "@/lib/services/mantenimiento.service";
import { CategoriaForm } from "@/components/mantenimiento/categoria-form";

export default async function CategoriasPage() {
  const user = await requireRole([Role.SUPER_ADMIN, Role.ADMIN_CONDOMINIO]);
  if (!user.condominioId) redirect("/seleccionar-condominio");

  const categorias = await MantenimientoService.listCategorias(user.condominioId);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Categorías de mantenimiento"
        description="Clasificación de tickets por tipo de trabajo"
        action={
          <Button variant="outline" asChild>
            <Link href="/mantenimiento">Volver a tickets</Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <CategoriaForm />

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold">Categorías existentes</h3>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Tickets</TableHead>
                <TableHead>Descripción</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categorias.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center text-muted-foreground">
                    No hay categorías. Crea la primera arriba.
                  </TableCell>
                </TableRow>
              ) : (
                categorias.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.nombre}</TableCell>
                    <TableCell>{c._count.tickets}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {c.descripcion ?? "—"}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
