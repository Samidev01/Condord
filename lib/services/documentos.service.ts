import { Role } from "@prisma/client";
import {
  auditCreate,
  buildPaginatedResult,
  getPaginationParams,
  notDeleted,
  prisma,
  softDeleteData,
  tenantWhere,
} from "./base";
import type { DocumentoInput } from "@/lib/validations/documentos";
import type { PaginationParams } from "@/types";

const subidoPorSelect = { id: true, name: true, email: true };

export class DocumentosService {
  static async list(
    role: Role,
    condominioId: string | null,
    params: PaginationParams & { categoria?: string } = {}
  ) {
    const tenant = tenantWhere(condominioId, role);
    const { page, pageSize, skip } = getPaginationParams(params);

    const where = {
      ...notDeleted,
      ...tenant,
      isActive: true,
      ...(params.categoria ? { categoria: params.categoria as never } : {}),
      ...(params.search
        ? {
            OR: [
              { titulo: { contains: params.search, mode: "insensitive" as const } },
              { descripcion: { contains: params.search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const [data, total] = await Promise.all([
      prisma.documento.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        include: { subidoPor: { select: subidoPorSelect } },
      }),
      prisma.documento.count({ where }),
    ]);

    return buildPaginatedResult(data, total, page, pageSize);
  }

  static async getById(id: string, role: Role, condominioId: string | null) {
    const tenant = tenantWhere(condominioId, role);
    return prisma.documento.findFirst({
      where: { id, ...notDeleted, ...tenant },
      include: { subidoPor: { select: subidoPorSelect } },
    });
  }

  static async create(input: DocumentoInput, actorId: string, condominioId: string) {
    return prisma.documento.create({
      data: {
        condominioId,
        titulo: input.titulo,
        descripcion: input.descripcion,
        categoria: input.categoria,
        fileUrl: input.fileUrl,
        fileName: input.fileName,
        mimeType: input.mimeType,
        isPublic: input.isPublic,
        subidoPorId: actorId,
        ...auditCreate(actorId),
      },
      include: { subidoPor: { select: subidoPorSelect } },
    });
  }

  static async softDelete(
    id: string,
    actorId: string,
    role: Role,
    condominioId: string | null
  ) {
    const tenant = tenantWhere(condominioId, role);
    const doc = await prisma.documento.findFirst({
      where: { id, ...notDeleted, ...tenant },
    });
    if (!doc) return null;

    return prisma.documento.update({
      where: { id },
      data: { ...softDeleteData(actorId), isActive: false },
    });
  }
}
