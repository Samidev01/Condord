import Link from "next/link";
import { notFound } from "next/navigation";
import { EstadoVotacion } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { requireAuth } from "@/lib/auth-helpers";
import { canManageAsambleas, canVote } from "@/lib/constants/roles";
import {
  ESTADO_ASAMBLEA_LABELS,
  ESTADO_ASAMBLEA_VARIANTS,
  ESTADO_VOTACION_LABELS,
  ESTADO_VOTACION_VARIANTS,
} from "@/lib/constants/documentos";
import { AsambleasService } from "@/lib/services/asambleas.service";
import { AsambleaGestion } from "@/components/asambleas/asamblea-gestion";
import { VotacionForm } from "@/components/asambleas/votacion-form";
import { VotarForm } from "@/components/asambleas/votar-form";
import { formatDate } from "@/lib/utils";

export default async function AsambleaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireAuth();
  const { id } = await params;

  const asamblea = await AsambleasService.getAsambleaById(id, user.role, user.condominioId);
  if (!asamblea) notFound();

  const isAdmin = canManageAsambleas(user.role);
  const puedeVotar = canVote(user.role);

  const votacionesConResultados = await Promise.all(
    asamblea.votaciones.map(async (v) => {
      const [resultados, miVoto] = await Promise.all([
        user.condominioId
          ? AsambleasService.resultadosVotacion(v.id, user.condominioId)
          : null,
        puedeVotar ? AsambleasService.getVotoUsuario(v.id, user.id) : null,
      ]);
      return { ...v, resultados, yaVoto: !!miVoto };
    })
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={asamblea.titulo}
        description={`Programada: ${formatDate(asamblea.fechaProgramada)}`}
        action={
          <Button variant="outline" asChild>
            <Link href="/asambleas">Volver</Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap gap-2">
                <Badge variant={ESTADO_ASAMBLEA_VARIANTS[asamblea.estado]}>
                  {ESTADO_ASAMBLEA_LABELS[asamblea.estado]}
                </Badge>
              </div>
              <CardTitle className="pt-2">Orden del día</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="whitespace-pre-wrap text-sm">
                {asamblea.descripcion ?? "Sin descripción."}
              </p>
              {asamblea.actaUrl && (
                <Button variant="link" className="mt-4 h-auto p-0" asChild>
                  <a href={asamblea.actaUrl} target="_blank" rel="noopener noreferrer">
                    Ver acta →
                  </a>
                </Button>
              )}
            </CardContent>
          </Card>

          <div className="space-y-4">
            <h3 className="font-semibold">Votaciones</h3>
            {votacionesConResultados.length === 0 ? (
              <p className="text-sm text-muted-foreground">No hay votaciones configuradas.</p>
            ) : (
              votacionesConResultados.map((v) => (
                <Card key={v.id}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="text-base">{v.titulo}</CardTitle>
                      <Badge variant={ESTADO_VOTACION_VARIANTS[v.estado] ?? "outline"}>
                        {ESTADO_VOTACION_LABELS[v.estado]}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {v.estado === EstadoVotacion.ABIERTA && puedeVotar && (
                      <VotarForm
                        votacionId={v.id}
                        opciones={v.opciones}
                        yaVoto={v.yaVoto}
                      />
                    )}
                    {v.resultados && (
                      <div className="space-y-2">
                        <p className="text-xs text-muted-foreground">
                          Total votos: {v.resultados.totalVotos}
                        </p>
                        {v.resultados.resultados.map((r) => (
                          <div key={r.id} className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span>{r.texto}</span>
                              <span>{r.votos} ({r.porcentaje}%)</span>
                            </div>
                            <div className="h-2 rounded-full bg-muted">
                              <div
                                className="h-2 rounded-full bg-primary"
                                style={{ width: `${r.porcentaje}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>

        <div className="space-y-6">
          {isAdmin && (
            <>
              <AsambleaGestion
                asambleaId={asamblea.id}
                estado={asamblea.estado}
                votaciones={asamblea.votaciones.map((v) => ({
                  id: v.id,
                  titulo: v.titulo,
                  estado: v.estado,
                }))}
              />
              <VotacionForm asambleaId={asamblea.id} />
            </>
          )}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Información</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Convocada por</span>
                <span>{asamblea.creadoPor.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Votaciones</span>
                <span>{asamblea.votaciones.length}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
