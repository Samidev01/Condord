"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Building2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ROLE_LABELS } from "@/lib/constants/roles";
import { Role } from "@prisma/client";
import { PageHeader } from "@/components/shared/page-header";

interface CondominioOption {
  id: string;
  role: Role;
  condominio: {
    id: string;
    nombre: string;
    slug: string;
  };
}

export function SeleccionarCondominio() {
  const router = useRouter();
  const { update } = useSession();
  const [condominios, setCondominios] = useState<CondominioOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [switching, setSwitching] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/condominios/switch")
      .then((r) => r.json())
      .then((res) => {
        if (res.success) setCondominios(res.data);
        setLoading(false);
      });
  }, []);

  const handleSelect = async (condominioId: string) => {
    setSwitching(condominioId);
    const res = await fetch("/api/condominios/switch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ condominioId }),
    });
    const result = await res.json();

    if (res.ok && result.data) {
      await update({
        condominioId: result.data.condominioId,
        condominioSlug: result.data.condominioSlug,
        condominioNombre: result.data.condominioNombre,
        role: result.data.role,
      });
      router.push("/dashboard");
      router.refresh();
    }
    setSwitching(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        title="Seleccionar condominio"
        description="Elige el condominio con el que deseas trabajar"
      />

      {condominios.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No tienes condominios asignados. Contacta al administrador.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {condominios.map((c) => (
            <Card
              key={c.id}
              className="cursor-pointer transition-shadow hover:shadow-md"
            >
              <CardHeader className="flex flex-row items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <Building2 className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <CardTitle>{c.condominio.nombre}</CardTitle>
                  <CardDescription>
                    {ROLE_LABELS[c.role]} · {c.condominio.slug}
                  </CardDescription>
                </div>
                <Button
                  onClick={() => handleSelect(c.condominio.id)}
                  disabled={switching === c.condominio.id}
                >
                  {switching === c.condominio.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Seleccionar"
                  )}
                </Button>
              </CardHeader>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
