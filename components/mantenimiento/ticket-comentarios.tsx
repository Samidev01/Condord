"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert } from "@/components/ui/alert";

interface TicketComentariosProps {
  ticketId: string;
  canPostInternal: boolean;
}

export function TicketComentariosForm({
  ticketId,
  canPostInternal,
}: TicketComentariosProps) {
  const router = useRouter();
  const [contenido, setContenido] = useState("");
  const [esInterno, setEsInterno] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await fetch(`/api/mantenimiento/tickets/${ticketId}/comentarios`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contenido, esInterno }),
    });
    const result = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(result.error || "No se pudo agregar el comentario");
      return;
    }

    setContenido("");
    setEsInterno(false);
    router.refresh();
  };

  return (
    <form className="space-y-3" onSubmit={handleSubmit}>
      {error && <Alert variant="destructive">{error}</Alert>}
      <div className="space-y-2">
        <Label htmlFor="comentario">Agregar comentario</Label>
        <Textarea
          id="comentario"
          value={contenido}
          onChange={(e) => setContenido(e.target.value)}
          placeholder="Escribe un comentario..."
        />
      </div>
      {canPostInternal && (
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={esInterno}
            onChange={(e) => setEsInterno(e.target.checked)}
          />
          Comentario interno (solo administración)
        </label>
      )}
      <Button type="submit" size="sm" disabled={loading || !contenido.trim()}>
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Publicar
      </Button>
    </form>
  );
}
