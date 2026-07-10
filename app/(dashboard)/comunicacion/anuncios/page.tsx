import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/shared/page-header";
import { requireAuth } from "@/lib/auth-helpers";
import { canManageAnuncios } from "@/lib/constants/roles";
import {
  AUDIENCIA_ANUNCIO_LABELS,
  TIPO_ANUNCIO_LABELS,
  TIPO_ANUNCIO_VARIANTS,
} from "@/lib/constants/comunicacion";
import { ComunicacionService } from "@/lib/services/comunicacion.service";
import { formatDate } from "@/lib/utils";

export default async function AnunciosPage() {
  const user = await requireAuth();
  if (!user.condominioId) redirect("/seleccionar-condominio");

  const { data: anuncios } = await ComunicacionService.listAnuncios(
    user.role,
    user.condominioId,
    { pageSize: 50 }
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Anuncios"
        description="Comunicados oficiales del condominio"
        action={
          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href="/comunicacion">Volver</Link>
            </Button>
            {canManageAnuncios(user.role) && (
              <Button asChild>
                <Link href="/comunicacion/anuncios/nuevo">
                  <Plus className="mr-2 h-4 w-4" />
                  Nuevo anuncio
                </Link>
              </Button>
            )}
          </div>
        }
      />

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Título</TableHead>
            <TableHead>Tipo</TableHead>
            <TableHead>Audiencia</TableHead>
            <TableHead>Autor</TableHead>
            <TableHead>Publicado</TableHead>
            <TableHead className="text-right">Acción</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {anuncios.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-muted-foreground">
                No hay anuncios publicados
              </TableCell>
            </TableRow>
          ) : (
            anuncios.map((a) => (
              <TableRow key={a.id}>
                <TableCell className="font-medium">
                  {a.isPinned && "📌 "}
                  {a.titulo}
                </TableCell>
                <TableCell>
                  <Badge variant={TIPO_ANUNCIO_VARIANTS[a.tipo] ?? "outline"}>
                    {TIPO_ANUNCIO_LABELS[a.tipo]}
                  </Badge>
                </TableCell>
                <TableCell>{AUDIENCIA_ANUNCIO_LABELS[a.audiencia]}</TableCell>
                <TableCell>{a.autor.name ?? a.autor.email}</TableCell>
                <TableCell>{formatDate(a.publicadoAt)}</TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/comunicacion/anuncios/${a.id}`}>Leer</Link>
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
