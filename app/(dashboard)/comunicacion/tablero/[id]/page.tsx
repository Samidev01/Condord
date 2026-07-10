import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { requireAuth } from "@/lib/auth-helpers";
import { ComunicacionService } from "@/lib/services/comunicacion.service";
import { ComentarioTablonForm } from "@/components/comunicacion/comentario-tablon-form";
import { formatDate } from "@/lib/utils";

export default async function PublicacionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAuth();
  const { id } = await params;

  const publicacion = await ComunicacionService.getPublicacionById(
    id,
    user.condominioId,
    user.role
  );
  if (!publicacion) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={publicacion.titulo}
        description={`Por ${publicacion.autor.name ?? publicacion.autor.email} · ${formatDate(publicacion.createdAt)}`}
        action={
          <Button variant="outline" asChild>
            <Link href="/comunicacion/tablero">Volver</Link>
          </Button>
        }
      />

      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle>{publicacion.titulo}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="whitespace-pre-wrap text-sm leading-relaxed">
            {publicacion.contenido}
          </p>
        </CardContent>
      </Card>

      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle>Comentarios ({publicacion.comentarios.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {publicacion.comentarios.length === 0 ? (
            <p className="text-sm text-muted-foreground">Sé el primero en comentar.</p>
          ) : (
            publicacion.comentarios.map((c) => (
              <div key={c.id} className="rounded-md border p-3 text-sm">
                <div className="mb-1 flex justify-between">
                  <span className="font-medium">{c.user.name ?? c.user.email}</span>
                  <span className="text-xs text-muted-foreground">
                    {formatDate(c.createdAt)}
                  </span>
                </div>
                <p>{c.contenido}</p>
              </div>
            ))
          )}
          <ComentarioTablonForm publicacionId={publicacion.id} />
        </CardContent>
      </Card>
    </div>
  );
}
