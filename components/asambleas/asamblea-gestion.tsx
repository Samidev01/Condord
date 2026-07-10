"use client";

import { useRouter } from "next/navigation";
import { EstadoAsamblea, EstadoVotacion } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { ESTADO_ASAMBLEA_LABELS } from "@/lib/constants/documentos";

interface AsambleaGestionProps {
  asambleaId: string;
  estado: EstadoAsamblea;
  votaciones: Array<{ id: string; titulo: string; estado: EstadoVotacion }>;
}

export function AsambleaGestion({ asambleaId, estado, votaciones }: AsambleaGestionProps) {
  const router = useRouter();

  const updateAsamblea = async (nuevoEstado: EstadoAsamblea) => {
    await fetch(`/api/asambleas/${asambleaId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado: nuevoEstado }),
    });
    router.refresh();
  };

  const updateVotacion = async (votacionId: string, nuevoEstado: EstadoVotacion) => {
    await fetch(`/api/asambleas/votaciones/${votacionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ estado: nuevoEstado }),
    });
    router.refresh();
  };

  return (
    <div className="space-y-4 rounded-lg border p-4">
      <h3 className="font-semibold">Gestión de asamblea</h3>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-muted-foreground">Estado:</span>
        <Select
          value={estado}
          onChange={(e) => updateAsamblea(e.target.value as EstadoAsamblea)}
        >
          {Object.entries(ESTADO_ASAMBLEA_LABELS).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </Select>
      </div>
      {votaciones.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium">Votaciones</p>
          {votaciones.map((v) => (
            <div key={v.id} className="flex items-center justify-between gap-2 text-sm">
              <span className="truncate">{v.titulo}</span>
              <div className="flex gap-1">
                {v.estado !== EstadoVotacion.ABIERTA && (
                  <Button size="sm" variant="outline" onClick={() => updateVotacion(v.id, EstadoVotacion.ABIERTA)}>
                    Abrir
                  </Button>
                )}
                {v.estado === EstadoVotacion.ABIERTA && (
                  <Button size="sm" variant="outline" onClick={() => updateVotacion(v.id, EstadoVotacion.CERRADA)}>
                    Cerrar
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
