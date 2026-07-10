"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";

interface VotacionFormProps {
  asambleaId: string;
}

export function VotacionForm({ asambleaId }: VotacionFormProps) {
  const router = useRouter();
  const [titulo, setTitulo] = useState("");
  const [tipo, setTipo] = useState("SI_NO");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await fetch(`/api/asambleas/${asambleaId}/votaciones`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ titulo, tipo }),
    });
    const result = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(result.error || "Error al crear votación");
      return;
    }
    setTitulo("");
    router.refresh();
  };

  return (
    <form className="space-y-3 rounded-lg border p-4" onSubmit={handleSubmit}>
      <h4 className="font-medium">Nueva votación</h4>
      {error && <Alert variant="destructive">{error}</Alert>}
      <div className="space-y-2">
        <Label>Pregunta</Label>
        <Input value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="¿Aprueba el presupuesto 2026?" />
      </div>
      <div className="space-y-2">
        <Label>Tipo</Label>
        <Select value={tipo} onChange={(e) => setTipo(e.target.value)}>
          <option value="SI_NO">Sí / No / Abstención</option>
          <option value="OPCION_MULTIPLE">Opción múltiple</option>
        </Select>
      </div>
      <Button type="submit" size="sm" disabled={loading || !titulo.trim()}>
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Agregar votación
      </Button>
    </form>
  );
}
