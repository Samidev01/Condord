"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { EstadoTicket, PrioridadTicket } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Alert } from "@/components/ui/alert";
import {
  ESTADO_TICKET_LABELS,
  PRIORIDAD_TICKET_LABELS,
} from "@/lib/constants/mantenimiento";

interface Option {
  id: string;
  label: string;
}

interface TicketGestionProps {
  ticketId: string;
  estado: EstadoTicket;
  prioridad: PrioridadTicket;
  asignadoAId: string | null;
  proveedores: Option[];
  canManage: boolean;
  isAssignedProvider: boolean;
}

export function TicketGestion({
  ticketId,
  estado,
  prioridad,
  asignadoAId,
  proveedores,
  canManage,
  isAssignedProvider,
}: TicketGestionProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    estado,
    prioridad,
    asignadoAId: asignadoAId ?? "",
    solucion: "",
    notasInternas: "",
  });

  if (!canManage && !isAssignedProvider) return null;

  const handleSave = async () => {
    setLoading(true);
    setError(null);
    const payload: Record<string, unknown> = {
      estado: form.estado,
      prioridad: form.prioridad,
      solucion: form.solucion || undefined,
    };
    if (canManage) {
      payload.asignadoAId = form.asignadoAId || null;
      payload.notasInternas = form.notasInternas || undefined;
    }

    const res = await fetch(`/api/mantenimiento/tickets/${ticketId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(result.error || "No se pudo actualizar");
      return;
    }
    router.refresh();
  };

  return (
    <div className="space-y-4 rounded-lg border p-4">
      <h3 className="font-semibold">Gestionar ticket</h3>
      {error && <Alert variant="destructive">{error}</Alert>}

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label>Estado</Label>
          <Select
            value={form.estado}
            onChange={(e) => setForm({ ...form, estado: e.target.value as EstadoTicket })}
          >
            {Object.entries(ESTADO_TICKET_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Prioridad</Label>
          <Select
            value={form.prioridad}
            onChange={(e) => setForm({ ...form, prioridad: e.target.value as PrioridadTicket })}
          >
            {Object.entries(PRIORIDAD_TICKET_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {canManage && (
        <div className="space-y-2">
          <Label>Asignar a proveedor</Label>
          <Select
            value={form.asignadoAId}
            onChange={(e) => setForm({ ...form, asignadoAId: e.target.value })}
          >
            <option value="">Sin asignar</option>
            {proveedores.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </Select>
        </div>
      )}

      <div className="space-y-2">
        <Label>Solución</Label>
        <Textarea
          value={form.solucion}
          onChange={(e) => setForm({ ...form, solucion: e.target.value })}
          placeholder="Describe la solución aplicada..."
        />
      </div>

      {canManage && (
        <div className="space-y-2">
          <Label>Notas internas</Label>
          <Textarea
            value={form.notasInternas}
            onChange={(e) => setForm({ ...form, notasInternas: e.target.value })}
            placeholder="Solo visible para administración..."
          />
        </div>
      )}

      <Button onClick={handleSave} disabled={loading}>
        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        Guardar cambios
      </Button>
    </div>
  );
}
