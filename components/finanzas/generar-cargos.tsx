"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface GenerarCargosProps {
  cuotaId: string;
}

export function GenerarCargos({ cuotaId }: GenerarCargosProps) {
  const router = useRouter();
  const [periodo, setPeriodo] = useState(
    `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}`
  );
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    await fetch("/api/finanzas/cuotas/generar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cuotaId, periodo }),
    });
    setLoading(false);
    router.refresh();
  };

  return (
    <div className="flex items-center gap-2">
      <Input
        value={periodo}
        onChange={(e) => setPeriodo(e.target.value)}
        placeholder="YYYY-MM"
        className="h-8 w-28"
      />
      <Button size="sm" variant="outline" onClick={handleGenerate} disabled={loading}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Generar"}
      </Button>
    </div>
  );
}
