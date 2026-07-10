import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/shared/page-header";
import { requireAuth } from "@/lib/auth-helpers";
import { ComunicacionService } from "@/lib/services/comunicacion.service";
import { formatDate } from "@/lib/utils";

export default async function TableroPage() {
  const user = await requireAuth();
  if (!user.condominioId) redirect("/seleccionar-condominio");

  const { data: publicaciones } = await ComunicacionService.listPublicaciones(
    user.condominioId,
    user.role,
    { pageSize: 50 }
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tablón de mensajes"
        description="Conversaciones de la comunidad"
        action={
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href="/comunicacion">Volver</Link>
            </Button>
            <Button asChild>
              <Link href="/comunicacion/tablero/nuevo">
                <Plus className="mr-2 h-4 w-4" />
                Nueva publicación
              </Link>
            </Button>
          </div>
        }
      />

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Título</TableHead>
            <TableHead>Autor</TableHead>
            <TableHead>Comentarios</TableHead>
            <TableHead>Fecha</TableHead>
            <TableHead className="text-right">Acción</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {publicaciones.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                No hay publicaciones en el tablón
              </TableCell>
            </TableRow>
          ) : (
            publicaciones.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.titulo}</TableCell>
                <TableCell>{p.autor.name ?? p.autor.email}</TableCell>
                <TableCell>{p._count.comentarios}</TableCell>
                <TableCell>{formatDate(p.createdAt)}</TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/comunicacion/tablero/${p.id}`}>Ver</Link>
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
