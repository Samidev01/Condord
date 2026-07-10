import { NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { auth } from "@/lib/auth";
import {
  canManageCondominio,
  canManageFinances,
  canAccessMaintenance,
  canManageMaintenance,
  canAccessComunicacion,
  canManageAnuncios,
  canAccessDocumentos,
  canManageDocumentos,
  canAccessAsambleas,
  canManageAsambleas,
  canAccessReportes,
  isSuperAdmin,
} from "@/lib/constants/roles";

export async function getApiUser() {
  const session = await auth();
  return session?.user ?? null;
}

export function unauthorized() {
  return NextResponse.json(
    { success: false, error: "No autorizado" },
    { status: 401 }
  );
}

export function forbidden() {
  return NextResponse.json(
    { success: false, error: "Acceso denegado" },
    { status: 403 }
  );
}

export function badRequest(error: string) {
  return NextResponse.json({ success: false, error }, { status: 400 });
}

export function notFound(message = "Recurso no encontrado") {
  return NextResponse.json({ success: false, error: message }, { status: 404 });
}

export function serverError() {
  return NextResponse.json(
    { success: false, error: "Error interno del servidor" },
    { status: 500 }
  );
}

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function created<T>(data: T) {
  return ok(data, 201);
}

export async function requireApiAuth() {
  const user = await getApiUser();
  if (!user) return { user: null, response: unauthorized() };
  return { user, response: null };
}

export function requireSuperAdmin(role: Role) {
  if (!isSuperAdmin(role)) return forbidden();
  return null;
}

export function requireManageCondominio(role: Role) {
  if (!canManageCondominio(role)) return forbidden();
  return null;
}

export function requireManageFinances(role: Role) {
  if (!canManageFinances(role)) return forbidden();
  return null;
}

export function requireAccessMaintenance(role: Role) {
  if (!canAccessMaintenance(role)) return forbidden();
  return null;
}

export function requireManageMaintenance(role: Role) {
  if (!canManageMaintenance(role)) return forbidden();
  return null;
}

export function requireAccessComunicacion(role: Role) {
  if (!canAccessComunicacion(role)) return forbidden();
  return null;
}

export function requireManageAnuncios(role: Role) {
  if (!canManageAnuncios(role)) return forbidden();
  return null;
}

export function requireAccessDocumentos(role: Role) {
  if (!canAccessDocumentos(role)) return forbidden();
  return null;
}

export function requireManageDocumentos(role: Role) {
  if (!canManageDocumentos(role)) return forbidden();
  return null;
}

export function requireAccessAsambleas(role: Role) {
  if (!canAccessAsambleas(role)) return forbidden();
  return null;
}

export function requireManageAsambleas(role: Role) {
  if (!canManageAsambleas(role)) return forbidden();
  return null;
}

export function requireAccessReportes(role: Role) {
  if (!canAccessReportes(role)) return forbidden();
  return null;
}

export function resolveTenantId(
  role: Role,
  sessionCondominioId: string | null,
  requestedCondominioId?: string | null
): string | null {
  if (isSuperAdmin(role)) {
    return requestedCondominioId ?? sessionCondominioId;
  }
  return sessionCondominioId;
}
