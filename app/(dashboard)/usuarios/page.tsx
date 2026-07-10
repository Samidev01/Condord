import Link from "next/link";
import { UserPlus } from "lucide-react";
import { requireRole } from "@/lib/auth-helpers";
import { UserService } from "@/lib/services/user.service";
import { Role } from "@prisma/client";
import { ROLE_LABELS } from "@/lib/constants/roles";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/shared/page-header";
import { redirect } from "next/navigation";

export default async function UsuariosPage() {
  const user = await requireRole([Role.SUPER_ADMIN, Role.ADMIN_CONDOMINIO]);

  if (!user.condominioId) {
    redirect("/seleccionar-condominio");
  }

  const { data: miembros } = await UserService.listByCondominio(
    user.condominioId
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Usuarios"
        description="Miembros del condominio"
        action={
          <Button asChild>
            <Link href="/usuarios/invitar">
              <UserPlus className="mr-2 h-4 w-4" />
              Invitar usuario
            </Link>
          </Button>
        }
      />

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Correo</TableHead>
            <TableHead>Rol</TableHead>
            <TableHead>Teléfono</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {miembros.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-muted-foreground">
                No hay usuarios en este condominio
              </TableCell>
            </TableRow>
          ) : (
            miembros.map((m) => {
              const miembro = m as {
                id: string;
                role: Role;
                isActive: boolean;
                user: {
                  id: string;
                  name: string | null;
                  email: string;
                  telefono: string | null;
                };
              };
              return (
                <TableRow key={miembro.id}>
                  <TableCell className="font-medium">
                    {miembro.user.name ?? "—"}
                  </TableCell>
                  <TableCell>{miembro.user.email}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">
                      {ROLE_LABELS[miembro.role]}
                    </Badge>
                  </TableCell>
                  <TableCell>{miembro.user.telefono ?? "—"}</TableCell>
                  <TableCell>
                    <Badge variant={miembro.isActive ? "success" : "destructive"}>
                      {miembro.isActive ? "Activo" : "Inactivo"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/usuarios/${miembro.user.id}`}>Ver perfil</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
