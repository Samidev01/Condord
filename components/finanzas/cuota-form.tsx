"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { cuotaSchema } from "@/lib/validations/finanzas";
import { z } from "zod";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export function CuotaForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  type CuotaFormInput = z.input<typeof cuotaSchema>;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CuotaFormInput>({
    resolver: zodResolver(cuotaSchema),
    defaultValues: {
      tipo: "ORDINARIA",
      periodicidad: "MENSUAL",
      moneda: "DOP",
      diaVencimiento: 5,
    },
  });

  const onSubmit = async (data: CuotaFormInput) => {
    setError(null);
    const res = await fetch("/api/finanzas/cuotas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) {
      setError(result.error || "No se pudo crear la cuota");
      return;
    }
    router.push("/finanzas/cuotas");
    router.refresh();
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Nueva cuota</CardTitle>
        <CardDescription>Crea una cuota ordinaria o extraordinaria</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          {error && <Alert variant="destructive">{error}</Alert>}

          <div className="space-y-2">
            <Label htmlFor="nombre">Nombre</Label>
            <Input id="nombre" {...register("nombre")} />
            {errors.nombre && <p className="text-sm text-destructive">{errors.nombre.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="descripcion">Descripción</Label>
            <Textarea id="descripcion" {...register("descripcion")} />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="tipo">Tipo</Label>
              <Select id="tipo" {...register("tipo")}>
                <option value="ORDINARIA">Ordinaria</option>
                <option value="EXTRAORDINARIA">Extraordinaria</option>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="periodicidad">Periodicidad</Label>
              <Select id="periodicidad" {...register("periodicidad")}>
                <option value="MENSUAL">Mensual</option>
                <option value="UNICA">Única</option>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="monto">Monto</Label>
              <Input id="monto" type="number" step="0.01" {...register("monto")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="moneda">Moneda</Label>
              <Input id="moneda" {...register("moneda")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="diaVencimiento">Día de vencimiento</Label>
              <Input id="diaVencimiento" type="number" {...register("diaVencimiento")} />
            </div>
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Crear cuota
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
