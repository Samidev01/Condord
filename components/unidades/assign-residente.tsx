"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, UserMinus, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Alert } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Residente {
  id: string;
  esPropietario: boolean;
  esArrendatario: boolean;
  user: { id: string; name: string | null; email: string };
}

interface Usuario {
  user: { id: string; name: string | null; email: string };
}

interface AssignResidenteProps {
  unidadId: string;
  residentes: Residente[];
  usuarios: Usuario[];
  canManage: boolean;
}

export function AssignResidente({
  unidadId,
  residentes: initialResidentes,
  usuarios,
  canManage,
}: AssignResidenteProps) {
  const router = useRouter();
  const [residentes, setResidentes] = useState(initialResidentes);
  const [userId, setUserId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const assignedIds = new Set(residentes.map((r) => r.user.id));
  const available = usuarios.filter((u) => !assignedIds.has(u.user.id));

  const handleAssign = async () => {
    if (!userId) return;
    setLoading(true);
    setError(null);

    const res = await fetch(`/api/unidades/${unidadId}/residentes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, esPropietario: true }),
    });

    const result = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(result.error || "Error al asignar");
      return;
    }

    router.refresh();
    setResidentes((prev) => [...prev, result.data]);
    setUserId("");
  };

  const handleRemove = async (uid: string) => {
    setLoading(true);
    const res = await fetch(
      `/api/unidades/${unidadId}/residentes?userId=${uid}`,
      { method: "DELETE" }
    );
    setLoading(false);
    if (res.ok) {
      setResidentes((prev) => prev.filter((r) => r.user.id !== uid));
      router.refresh();
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Residentes asignados</CardTitle>
        <CardDescription>Propietarios y arrendatarios de esta unidad</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && <Alert variant="destructive">{error}</Alert>}

        {residentes.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No hay residentes asignados
          </p>
        ) : (
          <ul className="space-y-2">
            {residentes.map((r) => (
              <li
                key={r.id}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div>
                  <p className="font-medium">{r.user.name ?? r.user.email}</p>
                  <p className="text-sm text-muted-foreground">{r.user.email}</p>
                  <div className="mt-1 flex gap-1">
                    {r.esPropietario && (
                      <Badge variant="default">Propietario</Badge>
                    )}
                    {r.esArrendatario && (
                      <Badge variant="secondary">Arrendatario</Badge>
                    )}
                  </div>
                </div>
                {canManage && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemove(r.user.id)}
                    disabled={loading}
                  >
                    <UserMinus className="h-4 w-4 text-destructive" />
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}

        {canManage && available.length > 0 && (
          <div className="flex flex-col gap-2 border-t pt-4 sm:flex-row sm:items-end">
            <div className="flex-1 space-y-2">
              <Label>Asignar usuario</Label>
              <Select
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
              >
                <option value="">Seleccionar usuario...</option>
                {available.map((u) => (
                  <option key={u.user.id} value={u.user.id}>
                    {u.user.name ?? u.user.email}
                  </option>
                ))}
              </Select>
            </div>
            <Button onClick={handleAssign} disabled={loading || !userId}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Asignar
                </>
              )}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
