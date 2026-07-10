"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { anuncioSchema } from "@/lib/validations/comunicacion";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export function AnuncioForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  type FormInput = z.input<typeof anuncioSchema>;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormInput>({
    resolver: zodResolver(anuncioSchema),
    defaultValues: {
      tipo: "GENERAL",
      audiencia: "TODOS",
      isPinned: false,
      notificar: true,
    },
  });

  const onSubmit = async (data: FormInput) => {
    setError(null);
    const res = await fetch("/api/comunicacion/anuncios", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) {
      setError(result.error || "No se pudo publicar el anuncio");
      return;
    }
    router.push(`/comunicacion/anuncios/${result.data.id}`);
    router.refresh();
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Nuevo anuncio</CardTitle>
        <CardDescription>Comunicado oficial del condominio</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          {error && <Alert variant="destructive">{error}</Alert>}

          <div className="space-y-2">
            <Label htmlFor="titulo">Título</Label>
            <Input id="titulo" {...register("titulo")} />
            {errors.titulo && (
              <p className="text-sm text-destructive">{errors.titulo.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="contenido">Contenido</Label>
            <Textarea id="contenido" rows={6} {...register("contenido")} />
            {errors.contenido && (
              <p className="text-sm text-destructive">{errors.contenido.message}</p>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="tipo">Tipo</Label>
              <Select id="tipo" {...register("tipo")}>
                <option value="GENERAL">General</option>
                <option value="URGENTE">Urgente</option>
                <option value="EVENTO">Evento</option>
                <option value="AVISO">Aviso</option>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="audiencia">Audiencia</Label>
              <Select id="audiencia" {...register("audiencia")}>
                <option value="TODOS">Todos</option>
                <option value="RESIDENTES">Residentes</option>
                <option value="ADMINISTRACION">Administración</option>
                <option value="PROVEEDORES">Proveedores</option>
              </Select>
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...register("isPinned")} />
              Fijar anuncio
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" {...register("notificar")} />
              Enviar notificación
            </label>
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Publicar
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
