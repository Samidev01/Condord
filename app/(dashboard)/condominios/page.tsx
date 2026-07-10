import Link from "next/link";
import { Plus } from "lucide-react";
import { requireSuperAdmin } from "@/lib/auth-helpers";
import { CondominioService } from "@/lib/services/condominio.service";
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

export default async function CondominiosPage() {
  const user = await requireSuperAdmin();
  const { data: condominios } = await CondominioService.list(
    user.role,
    user.condominioId
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Condominios"
        description="Gestiona todos los condominios del sistema"
        action={
          <Button asChild>
            <Link href="/condominios/nuevo">
              <Plus className="mr-2 h-4 w-4" />
              Nuevo condominio
            </Link>
          </Button>
        }
      />

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nombre</TableHead>
            <TableHead>Slug</TableHead>
            <TableHead>Ciudad</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="text-right">Acciones</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {condominios.length === 0 ? (
            <TableRow>
              <TableCell colSpan={5} className="text-center text-muted-foreground">
                No hay condominios registrados
              </TableCell>
            </TableRow>
          ) : (
            condominios.map((c) => {
              const condo = c as {
                id: string;
                nombre: string;
                slug: string;
                ciudad: string;
                isActive: boolean;
              };
              return (
                <TableRow key={condo.id}>
                  <TableCell className="font-medium">{condo.nombre}</TableCell>
                  <TableCell>{condo.slug}</TableCell>
                  <TableCell>{condo.ciudad}</TableCell>
                  <TableCell>
                    <Badge variant={condo.isActive ? "success" : "destructive"}>
                      {condo.isActive ? "Activo" : "Inactivo"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/condominios/${condo.id}`}>Editar</Link>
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
