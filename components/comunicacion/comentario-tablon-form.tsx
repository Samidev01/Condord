"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Alert } from "@/components/ui/alert";

interface ComentarioTablonFormProps {
  publicacionId: string;
}

export function ComentarioTablonForm({ publicacionId }: ComentarioTablonFormProps) {
  const router = useRouter();
  const [contenido, setContenido] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await fetch(`/api/comunicacion/tablero/${publicacionId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contenido }),
    });
    const result = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(result.error || "No se pudo comentar");
      return;
    }

    setContenido("");
    router.refresh();
  };

  return (
    <form className="space-y-3" onSubmit={handleSubmit}>
      {error && <Alert variant="destructive">{error}</Alert>}
      <Textarea
        value={contenido}
        onChange={(e) => setContenido(e.target.value)}
        placeholder="Escribe un comentario..."
      />
      <Button type="submit" size="sm" disabled={loading || !contenido.trim()}>
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Comentar
      </Button>
    </form>
  );
}
