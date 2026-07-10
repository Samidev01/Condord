import { Role } from "@prisma/client";
import prisma from "@/lib/prisma";
import type { PaginationParams, PaginatedResult } from "@/types";

const DEFAULT_PAGE_SIZE = 20;

export function getPaginationParams(params: PaginationParams) {
  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, params.pageSize ?? DEFAULT_PAGE_SIZE));
  const skip = (page - 1) * pageSize;
  return { page, pageSize, skip };
}

export function buildPaginatedResult<T>(
  data: T[],
  total: number,
  page: number,
  pageSize: number
): PaginatedResult<T> {
  return {
    data,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  };
}

/** Filtro base para excluir registros eliminados (soft delete) */
export const notDeleted = { deletedAt: null };

/** Filtro multi-tenant por condominio */
export function tenantWhere(
  condominioId: string | null,
  role: Role
): { condominioId?: string } {
  if (role === Role.SUPER_ADMIN) return {};
  if (!condominioId) throw new Error("Condominio no seleccionado");
  return { condominioId };
}

/** Campos de auditoría para crear registros */
export function auditCreate(userId: string) {
  return { createdBy: userId, updatedBy: userId };
}

/** Campos de auditoría para actualizar registros */
export function auditUpdate(userId: string) {
  return { updatedBy: userId, updatedAt: new Date() };
}

/** Soft delete */
export function softDeleteData(userId: string) {
  return { deletedAt: new Date(), updatedBy: userId };
}

export { prisma };
