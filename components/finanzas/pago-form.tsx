"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { pagoSchema } from "@/lib/validations/finanzas";
import { z } from "zod";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface Option {
  id: string;
  label: string;
}

interface PagoFormProps {
  unidades: Option[];
  cargos: Option[];
}

export function PagoForm({ unidades, cargos }: PagoFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  type PagoFormInput = z.input<typeof pagoSchema>;

  const {
    register,
    handleSubmit,
    formState: { isSubmitting, errors },
  } = useForm<PagoFormInput>({
    resolver: zodResolver(pagoSchema),
    defaultValues: {
      metodo: "TRANSFERENCIA",
    },
  });

  const onSubmit = async (data: PagoFormInput) => {
    setError(null);
    const payload = {
      ...data,
      unidadId: data.unidadId || undefined,
      cargoId: data.cargoId || undefined,
      referencia: data.referencia || undefined,
      notas: data.notas || undefined,
    };
    const res = await fetch("/api/finanzas/pagos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await res.json();
    if (!res.ok) {
      setError(result.error || "No se pudo registrar el pago");
      return;
    }
    router.push("/finanzas/pagos");
    router.refresh();
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Registrar pago</CardTitle>
        <CardDescription>Registra un pago manual de una unidad</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          {error && <Alert variant="destructive">{error}</Alert>}

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="unidadId">Unidad</Label>
              <Select id="unidadId" {...register("unidadId")}>
                <option value="">Selecciona una unidad...</option>
                {unidades.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="cargoId">Cargo (opcional)</Label>
              <Select id="cargoId" {...register("cargoId")}>
                <option value="">Sin cargo específico</option>
                {cargos.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="monto">Monto</Label>
              <Input id="monto" type="number" step="0.01" {...register("monto")} />
              {errors.monto && <p className="text-sm text-destructive">{errors.monto.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="metodo">Método de pago</Label>
              <Select id="metodo" {...register("metodo")}>
                <option value="TRANSFERENCIA">Transferencia</option>
                <option value="EFECTIVO">Efectivo</option>
                <option value="TARJETA">Tarjeta</option>
                <option value="CHEQUE">Cheque</option>
                <option value="OTRO">Otro</option>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="referencia">Referencia</Label>
            <Input id="referencia" {...register("referencia")} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notas">Notas</Label>
            <Textarea id="notas" {...register("notas")} />
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Registrar pago
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancelar
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
