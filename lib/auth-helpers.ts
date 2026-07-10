import { Role } from "@prisma/client";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export async function getCurrentUser() {
  const session = await auth();
  return session?.user ?? null;
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

export async function requireRole(allowedRoles: Role[]) {
  const user = await requireAuth();
  if (!allowedRoles.includes(user.role)) {
    redirect("/dashboard");
  }
  return user;
}

export async function requireTenant() {
  const user = await requireAuth();
  if (!user.condominioId && user.role !== Role.SUPER_ADMIN) {
    redirect("/seleccionar-condominio");
  }
  return user;
}

export async function requireSuperAdmin() {
  return requireRole([Role.SUPER_ADMIN]);
}

/**
 * Filtro Prisma para multi-tenant.
 * SuperAdmin puede ver todo; otros roles solo su condominio.
 */
export function tenantFilter(
  condominioId: string | null,
  role: Role
): { condominioId?: string } {
  if (role === Role.SUPER_ADMIN) {
    return {};
  }
  if (!condominioId) {
    throw new Error("Condominio no seleccionado");
  }
  return { condominioId };
}
