"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { documentoSchema } from "@/lib/validations/documentos";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export function DocumentoForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  type FormInput = z.input<typeof documentoSchema>;

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormInput>({
    resolver: zodResolver(documentoSchema),
    defaultValues: { categoria: "OTRO", isPublic: true },
  });

  const onSubmit = async (data: FormInput) => {
    setError(null);
    const res = await fetch("/api/documentos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!res.ok) {
      setError(result.error || "No se pudo subir el documento");
      return;
    }
    router.push("/documentos");
    router.refresh();
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Subir documento</CardTitle>
        <CardDescription>Enlace al archivo (PDF, Google Drive, etc.)</CardDescription>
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
            <Label htmlFor="descripcion">Descripción</Label>
            <Textarea id="descripcion" {...register("descripcion")} />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="categoria">Categoría</Label>
              <Select id="categoria" {...register("categoria")}>
                <option value="REGLAMENTO">Reglamento</option>
                <option value="ACTA">Acta</option>
                <option value="FINANCIERO">Financiero</option>
                <option value="LEGAL">Legal</option>
                <option value="CONTRATO">Contrato</option>
                <option value="OTRO">Otro</option>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="fileName">Nombre del archivo</Label>
              <Input id="fileName" placeholder="reglamento.pdf" {...register("fileName")} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="fileUrl">URL del documento</Label>
            <Input id="fileUrl" placeholder="https://..." {...register("fileUrl")} />
            {errors.fileUrl && <p className="text-sm text-destructive">{errors.fileUrl.message}</p>}
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Guardar
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>Cancelar</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
