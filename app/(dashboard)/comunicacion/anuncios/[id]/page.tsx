import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { requireAuth } from "@/lib/auth-helpers";
import {
  AUDIENCIA_ANUNCIO_LABELS,
  TIPO_ANUNCIO_LABELS,
  TIPO_ANUNCIO_VARIANTS,
} from "@/lib/constants/comunicacion";
import { ComunicacionService } from "@/lib/services/comunicacion.service";
import { formatDate } from "@/lib/utils";

export default async function AnuncioDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAuth();
  const { id } = await params;

  const anuncio = await ComunicacionService.getAnuncioById(
    id,
    user.role,
    user.condominioId
  );
  if (!anuncio) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={anuncio.titulo}
        description={`Publicado el ${formatDate(anuncio.publicadoAt)}`}
        action={
          <Button variant="outline" asChild>
            <Link href="/comunicacion/anuncios">Volver</Link>
          </Button>
        }
      />

      <Card className="max-w-3xl">
        <CardHeader>
          <div className="flex flex-wrap gap-2">
            <Badge variant={TIPO_ANUNCIO_VARIANTS[anuncio.tipo] ?? "outline"}>
              {TIPO_ANUNCIO_LABELS[anuncio.tipo]}
            </Badge>
            <Badge variant="outline">{AUDIENCIA_ANUNCIO_LABELS[anuncio.audiencia]}</Badge>
            {anuncio.isPinned && <Badge>Fijado</Badge>}
          </div>
          <CardTitle className="pt-2">{anuncio.titulo}</CardTitle>
          <p className="text-sm text-muted-foreground">
            Por {anuncio.autor.name ?? anuncio.autor.email}
          </p>
        </CardHeader>
        <CardContent>
          <div className="whitespace-pre-wrap text-sm leading-relaxed">
            {anuncio.contenido}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
