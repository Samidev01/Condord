import { Role } from "@prisma/client";
import {
  LayoutDashboard,
  Building2,
  Home,
  Users,
  UserCircle,
  Wallet,
  Wrench,
  Megaphone,
  FileText,
  Vote,
  BarChart3,
} from "lucide-react";
import { isSuperAdmin, canManageCondominio } from "@/lib/constants/roles";

export interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: Role[];
}

export const NAV_ITEMS: NavItem[] = [
  {
    href: "/dashboard",
    label: "Inicio",
    icon: LayoutDashboard,
  },
  {
    href: "/condominios",
    label: "Condominios",
    icon: Building2,
    roles: [Role.SUPER_ADMIN],
  },
  {
    href: "/unidades",
    label: "Unidades",
    icon: Home,
    roles: [Role.SUPER_ADMIN, Role.ADMIN_CONDOMINIO],
  },
  {
    href: "/usuarios",
    label: "Usuarios",
    icon: Users,
    roles: [Role.SUPER_ADMIN, Role.ADMIN_CONDOMINIO],
  },
  {
    href: "/finanzas",
    label: "Finanzas",
    icon: Wallet,
    roles: [Role.SUPER_ADMIN, Role.ADMIN_CONDOMINIO, Role.TESORERO],
  },
  {
    href: "/mantenimiento",
    label: "Mantenimiento",
    icon: Wrench,
    roles: [Role.SUPER_ADMIN, Role.ADMIN_CONDOMINIO, Role.RESIDENTE, Role.PROVEEDOR],
  },
  {
    href: "/comunicacion",
    label: "Comunicación",
    icon: Megaphone,
  },
  {
    href: "/documentos",
    label: "Documentos",
    icon: FileText,
  },
  {
    href: "/asambleas",
    label: "Asambleas",
    icon: Vote,
  },
  {
    href: "/reportes",
    label: "Reportes",
    icon: BarChart3,
    roles: [Role.SUPER_ADMIN, Role.ADMIN_CONDOMINIO, Role.TESORERO],
  },
  {
    href: "/perfil",
    label: "Mi perfil",
    icon: UserCircle,
  },
];

export function getNavItemsForRole(role: Role): NavItem[] {
  return NAV_ITEMS.filter((item) => {
    if (!item.roles) return true;
    if (isSuperAdmin(role)) return true;
    return item.roles.includes(role);
  });
}

/** Navegación inferior para móvil (máx. 4 ítems + menú lateral) */
export function getMobileNavItemsForRole(role: Role): NavItem[] {
  const items = getNavItemsForRole(role);
  const pick = (href: string) => items.find((i) => i.href === href);

  const mobile: NavItem[] = [];
  const inicio = pick("/dashboard");
  if (inicio) mobile.push(inicio);

  const comunicacion = pick("/comunicacion");
  if (comunicacion) mobile.push(comunicacion);

  const rolePriority = [
    "/finanzas",
    "/mantenimiento",
    "/asambleas",
    "/condominios",
    "/reportes",
    "/documentos",
  ];
  const third = rolePriority.map(pick).find(Boolean);
  if (third) mobile.push(third);

  const perfil = pick("/perfil");
  if (perfil) mobile.push(perfil);

  return mobile.slice(0, 4);
}

export function canAccessNav(href: string, role: Role): boolean {
  const item = NAV_ITEMS.find((i) => i.href === href);
  if (!item) return true;
  if (!item.roles) return true;
  if (isSuperAdmin(role)) return true;
  return item.roles.includes(role);
}

export { canManageCondominio };
