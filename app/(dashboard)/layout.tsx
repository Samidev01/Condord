import { requireAuth } from "@/lib/auth-helpers";
import { DashboardHeader } from "@/components/layout/dashboard-header";
import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { ComunicacionService } from "@/lib/services/comunicacion.service";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAuth();

  const unreadNotificaciones = user.condominioId
    ? await ComunicacionService.countNoLeidas(user.id, user.condominioId)
    : 0;

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader user={user} unreadNotificaciones={unreadNotificaciones} />
      <div className="flex">
        <DashboardSidebar role={user.role} />
        <main className="flex-1 overflow-auto p-4 pb-24 md:p-8 md:pb-8">{children}</main>
      </div>
      <MobileBottomNav role={user.role} />
    </div>
  );
}
