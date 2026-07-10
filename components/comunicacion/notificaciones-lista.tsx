"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

interface NotificacionesListaProps {
  notificaciones: Array<{
    id: string;
    titulo: string;
    mensaje: string;
    tipo: string;
    leida: boolean;
    enlace: string | null;
    createdAt: Date;
  }>;
}

export function NotificacionesLista({ notificaciones }: NotificacionesListaProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const marcarLeida = async (id: string, enlace?: string | null) => {
    setLoading(id);
    setError(null);
    await fetch(`/api/comunicacion/notificaciones/${id}/leer`, { method: "PATCH" });
    setLoading(null);
    router.refresh();
    if (enlace) router.push(enlace);
  };

  const marcarTodas = async () => {
    setLoading("all");
    setError(null);
    const res = await fetch("/api/comunicacion/notificaciones/leer-todas", {
      method: "POST",
    });
    setLoading(null);
    if (!res.ok) {
      setError("No se pudieron marcar las notificaciones");
      return;
    }
    router.refresh();
  };

  return (
    <div className="space-y-4">
      {error && <Alert variant="destructive">{error}</Alert>}

      <div className="flex justify-end">
        <Button
          variant="outline"
          size="sm"
          onClick={marcarTodas}
          disabled={loading === "all"}
        >
          {loading === "all" && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Marcar todas como leídas
        </Button>
      </div>

      {notificaciones.length === 0 ? (
        <p className="text-sm text-muted-foreground">No tienes notificaciones.</p>
      ) : (
        notificaciones.map((n) => (
          <div
            key={n.id}
            className={`rounded-md border p-4 ${n.leida ? "opacity-70" : "border-primary/30 bg-primary/5"}`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-medium">{n.titulo}</p>
                <p className="text-sm text-muted-foreground">{n.mensaje}</p>
              </div>
              {!n.leida && (
                <Button
                  size="sm"
                  variant="outline"
                  disabled={loading === n.id}
                  onClick={() => marcarLeida(n.id, n.enlace)}
                >
                  {loading === n.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : n.enlace ? (
                    "Ver"
                  ) : (
                    "Leída"
                  )}
                </Button>
              )}
              {n.leida && n.enlace && (
                <Button size="sm" variant="ghost" asChild>
                  <Link href={n.enlace}>Abrir</Link>
                </Button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
