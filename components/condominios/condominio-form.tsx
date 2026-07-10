"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  condominioSchema,
  type CondominioInput,
} from "@/lib/validations/condominio";
import { slugify } from "@/lib/utils";
import { useState } from "react";

interface CondominioFormProps {
  defaultValues?: Partial<CondominioInput>;
  condominioId?: string;
  mode?: "create" | "edit";
}

export function CondominioForm({
  defaultValues,
  condominioId,
  mode = "create",
}: CondominioFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CondominioInput>({
    resolver: zodResolver(condominioSchema),
    defaultValues: {
      ciudad: "Santo Domingo",
      provincia: "Distrito Nacional",
      ...defaultValues,
    },
  });

  const nombre = watch("nombre");

  const onSubmit = async (data: CondominioInput) => {
    setError(null);
    setSuccess(null);

    const url =
      mode === "create" ? "/api/condominios" : `/api/condominios/${condominioId}`;
    const method = mode === "create" ? "POST" : "PATCH";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await res.json();
    if (!res.ok) {
      setError(result.error || "Error al guardar");
      return;
    }

    setSuccess(mode === "create" ? "Condominio creado" : "Cambios guardados");
    router.push("/condominios");
    router.refresh();
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>
          {mode === "create" ? "Nuevo condominio" : "Editar condominio"}
        </CardTitle>
        <CardDescription>
          Información general del condominio (Ley 503-19)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {error && <Alert variant="destructive">{error}</Alert>}
          {success && <Alert variant="success">{success}</Alert>}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="nombre">Nombre *</Label>
              <Input
                id="nombre"
                {...register("nombre")}
                onBlur={() => {
                  if (mode === "create" && nombre) {
                    setValue("slug", slugify(nombre));
                  }
                }}
              />
              {errors.nombre && (
                <p className="text-sm text-destructive">{errors.nombre.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">Slug *</Label>
              <Input id="slug" {...register("slug")} />
              {errors.slug && (
                <p className="text-sm text-destructive">{errors.slug.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="rnc">RNC</Label>
              <Input id="rnc" {...register("rnc")} />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="direccion">Dirección *</Label>
              <Input id="direccion" {...register("direccion")} />
              {errors.direccion && (
                <p className="text-sm text-destructive">
                  {errors.direccion.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="ciudad">Ciudad *</Label>
              <Input id="ciudad" {...register("ciudad")} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="provincia">Provincia *</Label>
              <Input id="provincia" {...register("provincia")} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="telefono">Teléfono</Label>
              <Input id="telefono" {...register("telefono")} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Correo</Label>
              <Input id="email" type="email" {...register("email")} />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="descripcion">Descripción</Label>
              <Textarea id="descripcion" {...register("descripcion")} />
            </div>
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {mode === "create" ? "Crear condominio" : "Guardar cambios"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
            >
              Cancelar
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
