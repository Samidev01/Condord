import Link from "next/link";
import { redirect } from "next/navigation";
import { Bell, Megaphone, MessagesSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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

export default async function ComunicacionPage() {
  const user = await requireAuth();
  if (!user.condominioId) redirect("/seleccionar-condominio");

  const dashboard = await ComunicacionService.dashboard(
    user.condominioId,
    user.id,
    user.role
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Comunicación"
        description="Anuncios, notificaciones y tablón de mensajes"
        action={
          canManageAnuncios(user.role) ? (
            <Button asChild>
              <Link href="/comunicacion/anuncios/nuevo">Nuevo anuncio</Link>
            </Button>
          ) : undefined
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Bell className="h-4 w-4" />
              Notificaciones
            </CardTitle>
            <CardDescription>Sin leer: {dashboard.notificacionesNoLeidas}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" asChild>
              <Link href="/comunicacion/notificaciones">Ver notificaciones</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Megaphone className="h-4 w-4" />
              Anuncios
            </CardTitle>
            <CardDescription>Comunicados oficiales</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" asChild>
              <Link href="/comunicacion/anuncios">Ver anuncios</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <MessagesSquare className="h-4 w-4" />
              Tablón
            </CardTitle>
            <CardDescription>Mensajes de la comunidad</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" asChild>
              <Link href="/comunicacion/tablero">Ver tablón</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Anuncios recientes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {dashboard.anunciosRecientes.length === 0 ? (
              <p className="text-sm text-muted-foreground">No hay anuncios.</p>
            ) : (
              dashboard.anunciosRecientes.map((a) => (
                <Link
                  key={a.id}
                  href={`/comunicacion/anuncios/${a.id}`}
                  className="block rounded-md border p-3 transition-colors hover:bg-accent"
                >
                  <div className="flex items-center gap-2">
                    <p className="font-medium">{a.titulo}</p>
                    <Badge variant={TIPO_ANUNCIO_VARIANTS[a.tipo] ?? "outline"}>
                      {TIPO_ANUNCIO_LABELS[a.tipo]}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(a.publicadoAt)} · {AUDIENCIA_ANUNCIO_LABELS[a.audiencia]}
                  </p>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Tablón reciente</CardTitle>
            <Button size="sm" variant="outline" asChild>
              <Link href="/comunicacion/tablero/nuevo">Publicar</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {dashboard.publicacionesRecientes.length === 0 ? (
              <p className="text-sm text-muted-foreground">No hay publicaciones.</p>
            ) : (
              dashboard.publicacionesRecientes.map((p) => (
                <Link
                  key={p.id}
                  href={`/comunicacion/tablero/${p.id}`}
                  className="block rounded-md border p-3 transition-colors hover:bg-accent"
                >
                  <p className="font-medium">{p.titulo}</p>
                  <p className="text-xs text-muted-foreground">
                    {p.autor.name ?? p.autor.email} · {p._count.comentarios} comentarios
                  </p>
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
