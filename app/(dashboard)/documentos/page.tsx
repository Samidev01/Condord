import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus, FileText, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/shared/page-header";
import { requireAuth } from "@/lib/auth-helpers";
import { canManageDocumentos } from "@/lib/constants/roles";
import { CATEGORIA_DOCUMENTO_LABELS } from "@/lib/constants/documentos";
import { DocumentosService } from "@/lib/services/documentos.service";
import { formatDate } from "@/lib/utils";

export default async function DocumentosPage() {
  const user = await requireAuth();
  if (!user.condominioId) redirect("/seleccionar-condominio");

  const { data: documentos } = await DocumentosService.list(user.role, user.condominioId, {
    pageSize: 50,
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Repositorio de documentos"
        description="Reglamentos, actas, contratos y archivos legales"
        action={
          canManageDocumentos(user.role) ? (
            <Button asChild>
              <Link href="/documentos/nuevo">
                <Plus className="mr-2 h-4 w-4" />
                Subir documento
              </Link>
            </Button>
          ) : undefined
        }
      />

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Título</TableHead>
            <TableHead>Categoría</TableHead>
            <TableHead>Subido por</TableHead>
            <TableHead>Fecha</TableHead>
            <TableHead className="text-right">Acción</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {documentos.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                No hay documentos en el repositorio
              </TableCell>
            </TableRow>
          ) : (
            documentos.map((d) => (
              <TableRow key={d.id}>
                <TableCell className="font-medium">
                  <FileText className="mr-2 inline h-4 w-4" />
                  {d.titulo}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary">{CATEGORIA_DOCUMENTO_LABELS[d.categoria]}</Badge>
                </TableCell>
                <TableCell>{d.subidoPor.name ?? d.subidoPor.email}</TableCell>
                <TableCell>{formatDate(d.createdAt)}</TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" size="sm" asChild>
                    <a href={d.fileUrl} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="mr-1 h-3 w-3" />
                      Abrir
                    </a>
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
