import { Role } from "@prisma/client";
import {
  prisma,
  notDeleted,
  tenantWhere,
  getPaginationParams,
  buildPaginatedResult,
  auditCreate,
  auditUpdate,
  softDeleteData,
} from "./base";
import type { CondominioInput } from "@/lib/validations/condominio";
import type { PaginatedResult, PaginationParams } from "@/types";

export class CondominioService {
  static async list(
    role: Role,
    condominioId: string | null,
    params: PaginationParams = {}
  ): Promise<PaginatedResult<unknown>> {
    const { page, pageSize, skip } = getPaginationParams(params);
    const tenant = tenantWhere(condominioId, role);

    const where = {
      ...notDeleted,
      ...tenant,
      ...(params.search
        ? {
            OR: [
              { nombre: { contains: params.search, mode: "insensitive" as const } },
              { slug: { contains: params.search, mode: "insensitive" as const } },
              { ciudad: { contains: params.search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const [data, total] = await Promise.all([
      prisma.condominio.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { nombre: "asc" },
      }),
      prisma.condominio.count({ where }),
    ]);

    return buildPaginatedResult(data, total, page, pageSize);
  }

  static async getById(id: string) {
    return prisma.condominio.findFirst({
      where: { id, ...notDeleted },
      include: {
        _count: { select: { miembros: true, unidades: true } },
      },
    });
  }

  static async getBySlug(slug: string) {
    return prisma.condominio.findFirst({
      where: { slug, ...notDeleted },
    });
  }

  static async create(data: CondominioInput, userId: string) {
    return prisma.condominio.create({
      data: {
        ...data,
        email: data.email || null,
        ...auditCreate(userId),
      },
    });
  }

  static async update(id: string, data: Partial<CondominioInput>, userId: string) {
    return prisma.condominio.update({
      where: { id },
      data: {
        ...data,
        email: data.email || null,
        ...auditUpdate(userId),
      },
    });
  }

  static async softDelete(id: string, userId: string) {
    return prisma.condominio.update({
      where: { id },
      data: softDeleteData(userId),
    });
  }
}
