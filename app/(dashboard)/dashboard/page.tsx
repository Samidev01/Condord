import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth-helpers";
import { ROLE_LABELS } from "@/lib/constants/roles";
import { Role } from "@prisma/client";
import {
  Building2,
  Home,
  Wallet,
  Wrench,
  Megaphone,
  FileText,
  Vote,
  BarChart3,
  Bell,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { canManageCondominio, isSuperAdmin } from "@/lib/constants/roles";
import { ReportesService } from "@/lib/services/reportes.service";
import { formatCurrency } from "@/lib/utils";
import { ESTADO_TICKET_LABELS } from "@/lib/constants/mantenimiento";

export default async function DashboardPage() {
  const user = await requireAuth();

  if (!user.condominioId && user.role !== Role.SUPER_ADMIN) {
    redirect("/seleccionar-condominio");
  }

  const dash = await ReportesService.dashboardPorRol(
    user.condominioId,
    user.role,
    user.id
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">
          Bienvenido, {user.name ?? "Usuario"}
        </h1>
        <p className="text-muted-foreground">
          {user.condominioNombre ?? "Panel global"} · {ROLE_LABELS[user.role]}
        </p>
      </div>

      {dash.tipo === "super_admin" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Condominios activos</CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-bold">{dash.condominios}</CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Usuarios registrados</CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-bold">{dash.usuarios}</CardContent>
          </Card>
        </div>
      )}

      {dash.tipo === "admin" && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Unidades</CardTitle>
                <Home className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dash.ocupacion.unidades}</div>
                <CardDescription>{dash.ocupacion.tasaOcupacion}% ocupación</CardDescription>
              </CardContent>
            </Card>
            {dash.finanzas && (
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Morosidad</CardTitle>
                  <Wallet className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-amber-700">
                    {dash.finanzas.morosidadPorcentaje}%
                  </div>
                  <CardDescription>
                    {formatCurrency(dash.finanzas.totalPendiente)} pendiente
                  </CardDescription>
                </CardContent>
              </Card>
            )}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Tickets abiertos</CardTitle>
                <Wrench className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dash.mantenimiento.ticketsAbiertos}</div>
                <Button variant="link" className="mt-1 h-auto p-0" asChild>
                  <Link href="/mantenimiento">Ver mantenimiento →</Link>
                </Button>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Asambleas activas</CardTitle>
                <Vote className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dash.gobernanza.asambleasActivas}</div>
                <CardDescription>{dash.gobernanza.documentos} documentos</CardDescription>
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {dash.tipo === "tesorero" && dash.finanzas && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader><CardTitle className="text-sm">Facturado</CardTitle></CardHeader>
            <CardContent className="text-2xl font-bold">
              {formatCurrency(dash.finanzas.totalFacturado)}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm">Cobrado</CardTitle></CardHeader>
            <CardContent className="text-2xl font-bold text-green-700">
              {formatCurrency(dash.finanzas.totalPagado)}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm">Morosidad</CardTitle></CardHeader>
            <CardContent className="text-2xl font-bold text-amber-700">
              {dash.finanzas.morosidadPorcentaje}%
            </CardContent>
          </Card>
        </div>
      )}

      {dash.tipo === "residente" && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm">Notificaciones</CardTitle>
              <Bell className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dash.notificaciones}</div>
              <Button variant="link" className="h-auto p-0" asChild>
                <Link href="/comunicacion/notificaciones">Ver →</Link>
              </Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm">Tickets activos</CardTitle></CardHeader>
            <CardContent className="text-2xl font-bold">{dash.ticketsAbiertos}</CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm">Asambleas</CardTitle></CardHeader>
            <CardContent className="text-2xl font-bold">{dash.asambleasActivas}</CardContent>
          </Card>
        </div>
      )}

      {dash.tipo === "proveedor" && (
        <Card>
          <CardHeader>
            <CardTitle>Tickets asignados</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {dash.ticketsAsignados.length === 0 ? (
              <p className="text-sm text-muted-foreground">No tienes tickets asignados.</p>
            ) : (
              dash.ticketsAsignados.map((t) => (
                <div key={t.id} className="flex items-center justify-between rounded-md border p-3 text-sm">
                  <div>
                    <p className="font-medium">{t.folio} — {t.titulo}</p>
                    <p className="text-muted-foreground">{t.unidad?.codigo ?? "—"}</p>
                  </div>
                  <Badge variant="secondary">{ESTADO_TICKET_LABELS[t.estado]}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[
          { title: "Unidades", icon: Home, href: "/unidades", roles: null },
          { title: "Finanzas", icon: Wallet, href: "/finanzas", roles: ["SUPER_ADMIN", "ADMIN_CONDOMINIO", "TESORERO"] },
          { title: "Mantenimiento", icon: Wrench, href: "/mantenimiento", roles: ["SUPER_ADMIN", "ADMIN_CONDOMINIO", "RESIDENTE", "PROVEEDOR"] },
          { title: "Comunicación", icon: Megaphone, href: "/comunicacion", roles: null },
          { title: "Documentos", icon: FileText, href: "/documentos", roles: null },
          { title: "Asambleas", icon: Vote, href: "/asambleas", roles: null },
          { title: "Reportes", icon: BarChart3, href: "/reportes", roles: ["SUPER_ADMIN", "ADMIN_CONDOMINIO", "TESORERO"] },
        ]
          .filter((s) => !s.roles || s.roles.includes(user.role))
          .map((stat) => (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <Button variant="link" className="h-auto p-0" asChild>
                  <Link href={stat.href}>Ir a {stat.title.toLowerCase()} →</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
      </div>

      {canManageCondominio(user.role) && (
        <Card>
          <CardHeader>
            <CardTitle>Acciones rápidas</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button asChild><Link href="/unidades/nuevo">Nueva unidad</Link></Button>
            <Button variant="outline" asChild><Link href="/usuarios/invitar">Invitar usuario</Link></Button>
            <Button variant="outline" asChild><Link href="/asambleas/nuevo">Convocar asamblea</Link></Button>
            <Button variant="outline" asChild><Link href="/documentos/nuevo">Subir documento</Link></Button>
          </CardContent>
        </Card>
      )}

      {isSuperAdmin(user.role) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Super Admin
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button asChild><Link href="/condominios/nuevo">Nuevo condominio</Link></Button>
            <Button variant="outline" asChild><Link href="/condominios">Ver condominios</Link></Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
