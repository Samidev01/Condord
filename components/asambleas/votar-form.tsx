"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";

interface Opcion {
  id: string;
  texto: string;
}

interface VotarFormProps {
  votacionId: string;
  opciones: Opcion[];
  yaVoto: boolean;
}

export function VotarForm({ votacionId, opciones, yaVoto }: VotarFormProps) {
  const router = useRouter();
  const [opcionId, setOpcionId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [voted, setVoted] = useState(yaVoto);

  if (voted) {
    return <p className="text-sm text-muted-foreground">✓ Ya emitiste tu voto.</p>;
  }

  const handleVote = async () => {
    if (!opcionId) return;
    setLoading(true);
    setError(null);
    const res = await fetch(`/api/asambleas/votaciones/${votacionId}/votar`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ opcionId }),
    });
    const result = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(result.error || "No se pudo registrar el voto");
      return;
    }
    setVoted(true);
    router.refresh();
  };

  return (
    <div className="space-y-3">
      {error && <Alert variant="destructive">{error}</Alert>}
      <div className="space-y-2">
        {opciones.map((o) => (
          <label key={o.id} className="flex items-center gap-2 text-sm">
            <input
              type="radio"
              name={`voto-${votacionId}`}
              value={o.id}
              checked={opcionId === o.id}
              onChange={() => setOpcionId(o.id)}
            />
            {o.texto}
          </label>
        ))}
      </div>
      <Button size="sm" onClick={handleVote} disabled={loading || !opcionId}>
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Emitir voto
      </Button>
    </div>
  );
}
