"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Role } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Alert } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  inviteUserSchema,
  type InviteUserInput,
} from "@/lib/validations/user";
import { ROLE_LABELS } from "@/lib/constants/roles";
import { useState } from "react";

const INVITE_ROLES: Role[] = [
  Role.ADMIN_CONDOMINIO,
  Role.TESORERO,
  Role.RESIDENTE,
  Role.VIGILANTE,
  Role.PROVEEDOR,
];

export function InviteUserForm({ condominioId }: { condominioId: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [tempPassword, setTempPassword] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<InviteUserInput>({
    resolver: zodResolver(inviteUserSchema),
    defaultValues: {
      condominioId,
      role: Role.RESIDENTE,
    },
  });

  const onSubmit = async (data: InviteUserInput) => {
    setError(null);
    setTempPassword(null);

    const res = await fetch("/api/users/invite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const result = await res.json();
    if (!res.ok) {
      setError(result.error || "Error al invitar");
      return;
    }

    if (result.data?.tempPassword) {
      setTempPassword(result.data.tempPassword);
    } else {
      router.push("/usuarios");
      router.refresh();
    }
  };

  return (
    <Card className="max-w-lg">
      <CardHeader>
        <CardTitle>Invitar usuario</CardTitle>
        <CardDescription>
          Agrega un nuevo miembro al condominio por correo electrónico
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {error && <Alert variant="destructive">{error}</Alert>}

          {tempPassword && (
            <Alert variant="success">
              <p className="font-medium">Usuario creado exitosamente</p>
              <p className="mt-1">
                Contraseña temporal: <strong>{tempPassword}</strong>
              </p>
              <p className="mt-1 text-xs">
                Comparte esta contraseña con el usuario de forma segura.
              </p>
              <Button
                className="mt-3"
                size="sm"
                onClick={() => router.push("/usuarios")}
              >
                Ir a usuarios
              </Button>
            </Alert>
          )}

          {!tempPassword && (
            <>
              <div className="space-y-2">
                <Label htmlFor="name">Nombre</Label>
                <Input id="name" {...register("name")} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Correo electrónico *</Label>
                <Input id="email" type="email" {...register("email")} />
                {errors.email && (
                  <p className="text-sm text-destructive">{errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Rol *</Label>
                <Select id="role" {...register("role")}>
                  {INVITE_ROLES.map((role) => (
                    <option key={role} value={role}>
                      {ROLE_LABELS[role]}
                    </option>
                  ))}
                </Select>
              </div>

              <input type="hidden" {...register("condominioId")} />

              <div className="flex gap-2">
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Enviar invitación
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                >
                  Cancelar
                </Button>
              </div>
            </>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
