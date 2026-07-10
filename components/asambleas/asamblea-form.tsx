"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { asambleaSchema } from "@/lib/validations/asambleas";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function AsambleaForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [notificar, setNotificar] = useState(true);

  type FormInput = z.input<typeof asambleaSchema>;

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormInput>({
    resolver: zodResolver(asambleaSchema),
  });

  const onSubmit = async (data: FormInput) => {
    setError(null);
    const res = await fetch("/api/asambleas", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, notificar }),
    });
    const result = await res.json();
    if (!res.ok) {
      setError(result.error || "No se pudo crear la asamblea");
      return;
    }
    router.push(`/asambleas/${result.data.id}`);
    router.refresh();
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Convocar asamblea</CardTitle>
        <CardDescription>Programa una asamblea de propietarios (Ley 503-19)</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
          {error && <Alert variant="destructive">{error}</Alert>}
          <div className="space-y-2">
            <Label htmlFor="titulo">Título</Label>
            <Input id="titulo" {...register("titulo")} />
            {errors.titulo && <p className="text-sm text-destructive">{errors.titulo.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="descripcion">Orden del día</Label>
            <Textarea id="descripcion" rows={4} {...register("descripcion")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="fechaProgramada">Fecha y hora</Label>
            <Input id="fechaProgramada" type="datetime-local" {...register("fechaProgramada")} />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={notificar} onChange={(e) => setNotificar(e.target.checked)} />
            Notificar a residentes
          </label>
          <div className="flex gap-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Crear asamblea
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>Cancelar</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
