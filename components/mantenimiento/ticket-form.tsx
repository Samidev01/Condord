"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ticketMantenimientoSchema } from "@/lib/validations/mantenimiento";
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

interface TicketFormProps {
  categorias: Option[];
  unidades: Option[];
}

export function TicketForm({ categorias, unidades }: TicketFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  type FormInput = z.input<typeof ticketMantenimientoSchema>;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormInput>({
    resolver: zodResolver(ticketMantenimientoSchema),
    defaultValues: {
      prioridad: "MEDIA",
    },
  });

  const onSubmit = async (data: FormInput) => {
    setError(null);
    const payload = {
      ...data,
      unidadId: data.unidadId || undefined,
      ubicacion: data.ubicacion || undefined,
    };
    const res = await fetch("/api/mantenimiento/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await res.json();
    if (!res.ok) {
      setError(result.error || "No se pudo crear el ticket");
      return;
    }
    router.push(`/mantenimiento/tickets/${result.data.id}`);
    router.refresh();
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Reportar problema</CardTitle>
        <CardDescription>Describe el incidente de mantenimiento</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          {error && <Alert variant="destructive">{error}</Alert>}

          <div className="space-y-2">
            <Label htmlFor="titulo">Título</Label>
            <Input id="titulo" placeholder="Ej: Fuga en baño principal" {...register("titulo")} />
            {errors.titulo && (
              <p className="text-sm text-destructive">{errors.titulo.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="descripcion">Descripción</Label>
            <Textarea
              id="descripcion"
              rows={4}
              placeholder="Detalla el problema..."
              {...register("descripcion")}
            />
            {errors.descripcion && (
              <p className="text-sm text-destructive">{errors.descripcion.message}</p>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="categoriaId">Categoría</Label>
              <Select id="categoriaId" {...register("categoriaId")}>
                <option value="">Selecciona...</option>
                {categorias.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </Select>
              {errors.categoriaId && (
                <p className="text-sm text-destructive">{errors.categoriaId.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="prioridad">Prioridad</Label>
              <Select id="prioridad" {...register("prioridad")}>
                <option value="BAJA">Baja</option>
                <option value="MEDIA">Media</option>
                <option value="ALTA">Alta</option>
                <option value="URGENTE">Urgente</option>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="unidadId">Unidad (opcional)</Label>
              <Select id="unidadId" {...register("unidadId")}>
                <option value="">Área común / sin unidad</option>
                {unidades.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ubicacion">Ubicación</Label>
              <Input
                id="ubicacion"
                placeholder="Ej: Piscina, lobby..."
                {...register("ubicacion")}
              />
            </div>
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Crear ticket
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
