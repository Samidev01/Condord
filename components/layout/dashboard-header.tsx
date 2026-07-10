"use client";

import { signOut } from "next-auth/react";
import Link from "next/link";
import { Building2, Bell, LogOut, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROLE_LABELS } from "@/lib/constants/roles";
import { useUIStore } from "@/lib/stores/tenant-store";
import { Role } from "@prisma/client";

interface DashboardHeaderProps {
  user: {
    name?: string | null;
    email?: string | null;
    role: Role;
    condominioNombre?: string | null;
  };
  unreadNotificaciones?: number;
}

export function DashboardHeader({ user, unreadNotificaciones = 0 }: DashboardHeaderProps) {
  const { toggleSidebar } = useUIStore();

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={toggleSidebar}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <Link href="/dashboard" className="flex items-center gap-2">
            <Building2 className="h-6 w-6 text-primary" />
            <span className="font-bold text-primary">CondoRD</span>
          </Link>
          {user.condominioNombre && (
            <span className="hidden text-sm text-muted-foreground sm:inline">
              / {user.condominioNombre}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="relative" asChild>
            <Link href="/comunicacion/notificaciones" aria-label="Notificaciones">
              <Bell className="h-5 w-5" />
              {unreadNotificaciones > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
                  {unreadNotificaciones > 9 ? "9+" : unreadNotificaciones}
                </span>
              )}
            </Link>
          </Button>
          <div className="hidden text-right text-sm sm:block">
            <p className="font-medium">{user.name}</p>
            <p className="text-xs text-muted-foreground">
              {ROLE_LABELS[user.role]}
            </p>
          </div>
          <Button
            variant="outline"
            size="icon"
            className="shrink-0 sm:hidden"
            onClick={() => signOut({ callbackUrl: "/" })}
            aria-label="Cerrar sesión"
          >
            <LogOut className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="hidden sm:inline-flex"
            onClick={() => signOut({ callbackUrl: "/" })}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Salir
          </Button>
        </div>
      </div>
    </header>
  );
}
