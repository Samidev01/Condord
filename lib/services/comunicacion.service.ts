import { AudienciaAnuncio, Role, TipoNotificacion } from "@prisma/client";
import {
  auditCreate,
  buildPaginatedResult,
  getPaginationParams,
  notDeleted,
  prisma,
  tenantWhere,
} from "./base";
import { canManageAnuncios } from "@/lib/constants/roles";
import type {
  AnuncioInput,
  ComentarioTablonInput,
  PublicacionTablonInput,
} from "@/lib/validations/comunicacion";
import type { PaginationParams } from "@/types";

const autorSelect = { id: true, name: true, email: true };

function audienciaParaRol(role: Role): AudienciaAnuncio[] {
  if (canManageAnuncios(role)) {
    return [
      AudienciaAnuncio.TODOS,
      AudienciaAnuncio.RESIDENTES,
      AudienciaAnuncio.ADMINISTRACION,
      AudienciaAnuncio.PROVEEDORES,
    ];
  }
  switch (role) {
    case Role.RESIDENTE:
      return [AudienciaAnuncio.TODOS, AudienciaAnuncio.RESIDENTES];
    case Role.PROVEEDOR:
      return [AudienciaAnuncio.TODOS, AudienciaAnuncio.PROVEEDORES];
    case Role.TESORERO:
    case Role.ADMIN_CONDOMINIO:
    case Role.SUPER_ADMIN:
      return [AudienciaAnuncio.TODOS, AudienciaAnuncio.ADMINISTRACION];
    case Role.VIGILANTE:
      return [AudienciaAnuncio.TODOS, AudienciaAnuncio.ADMINISTRACION];
    default:
      return [AudienciaAnuncio.TODOS];
  }
}

async function usuariosPorAudiencia(condominioId: string, audiencia: AudienciaAnuncio) {
  const roles: Role[] =
    audiencia === AudienciaAnuncio.TODOS
      ? [
          Role.SUPER_ADMIN,
          Role.ADMIN_CONDOMINIO,
          Role.TESORERO,
          Role.RESIDENTE,
          Role.VIGILANTE,
          Role.PROVEEDOR,
        ]
      : audiencia === AudienciaAnuncio.RESIDENTES
        ? [Role.RESIDENTE]
        : audiencia === AudienciaAnuncio.PROVEEDORES
          ? [Role.PROVEEDOR]
          : [Role.SUPER_ADMIN, Role.ADMIN_CONDOMINIO, Role.TESORERO, Role.VIGILANTE];

  const miembros = await prisma.userCondominio.findMany({
    where: {
      condominioId,
      role: { in: roles },
      ...notDeleted,
      isActive: true,
    },
    select: { userId: true },
  });

  return [...new Set(miembros.map((m) => m.userId))];
}

export class ComunicacionService {
  // ─── Anuncios ──────────────────────────────────────────────────────────────

  static async listAnuncios(
    role: Role,
    condominioId: string | null,
    params: PaginationParams = {}
  ) {
    const tenant = tenantWhere(condominioId, role);
    const { page, pageSize, skip } = getPaginationParams(params);
    const audiencias = audienciaParaRol(role);

    const where = {
      ...notDeleted,
      ...tenant,
      isActive: true,
      ...(canManageAnuncios(role) ? {} : { audiencia: { in: audiencias } }),
      OR: [
        { fechaExpiracion: null },
        { fechaExpiracion: { gte: new Date() } },
      ],
      ...(params.search
        ? {
            AND: [
              {
                OR: [
                  { titulo: { contains: params.search, mode: "insensitive" as const } },
                  { contenido: { contains: params.search, mode: "insensitive" as const } },
                ],
              },
            ],
          }
        : {}),
    };

    const [data, total] = await Promise.all([
      prisma.anuncio.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: [{ isPinned: "desc" }, { publicadoAt: "desc" }],
        include: { autor: { select: autorSelect } },
      }),
      prisma.anuncio.count({ where }),
    ]);

    return buildPaginatedResult(data, total, page, pageSize);
  }

  static async getAnuncioById(id: string, role: Role, condominioId: string | null) {
    const tenant = tenantWhere(condominioId, role);
    const audiencias = audienciaParaRol(role);

    return prisma.anuncio.findFirst({
      where: {
        id,
        ...notDeleted,
        ...tenant,
        ...(canManageAnuncios(role) ? {} : { audiencia: { in: audiencias } }),
      },
      include: { autor: { select: autorSelect } },
    });
  }

  static async createAnuncio(
    input: AnuncioInput,
    actorId: string,
    condominioId: string
  ) {
    const anuncio = await prisma.anuncio.create({
      data: {
        condominioId,
        autorId: actorId,
        titulo: input.titulo,
        contenido: input.contenido,
        tipo: input.tipo,
        audiencia: input.audiencia,
        isPinned: input.isPinned,
        notificar: input.notificar,
        fechaExpiracion: input.fechaExpiracion,
        ...auditCreate(actorId),
      },
      include: { autor: { select: autorSelect } },
    });

    if (input.notificar) {
      await this.crearNotificacionesAnuncio(anuncio.id, condominioId, anuncio);
    }

    return anuncio;
  }

  static async crearNotificacionesAnuncio(
    anuncioId: string,
    condominioId: string,
    anuncio: { titulo: string; audiencia: AudienciaAnuncio }
  ) {
    const userIds = await usuariosPorAudiencia(condominioId, anuncio.audiencia);

    if (!userIds.length) return;

    await prisma.notificacion.createMany({
      data: userIds.map((userId) => ({
        condominioId,
        userId,
        titulo: "Nuevo anuncio",
        mensaje: anuncio.titulo,
        tipo: TipoNotificacion.ANUNCIO,
        enlace: `/comunicacion/anuncios/${anuncioId}`,
        referenciaId: anuncioId,
      })),
    });
  }

  // ─── Notificaciones ────────────────────────────────────────────────────────

  static async listNotificaciones(
    userId: string,
    condominioId: string | null,
    params: PaginationParams = {}
  ) {
    if (!condominioId) throw new Error("Condominio no seleccionado");

    const { page, pageSize, skip } = getPaginationParams(params);
    const where = {
      userId,
      condominioId,
      ...notDeleted,
    };

    const [data, total] = await Promise.all([
      prisma.notificacion.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: "desc" },
      }),
      prisma.notificacion.count({ where }),
    ]);

    return buildPaginatedResult(data, total, page, pageSize);
  }

  static async countNoLeidas(userId: string, condominioId: string) {
    return prisma.notificacion.count({
      where: { userId, condominioId, leida: false, ...notDeleted },
    });
  }

  static async marcarLeida(id: string, userId: string, condominioId: string) {
    const notif = await prisma.notificacion.findFirst({
      where: { id, userId, condominioId, ...notDeleted },
    });
    if (!notif) return null;

    return prisma.notificacion.update({
      where: { id },
      data: { leida: true },
    });
  }

  static async marcarTodasLeidas(userId: string, condominioId: string) {
    await prisma.notificacion.updateMany({
      where: { userId, condominioId, leida: false, ...notDeleted },
      data: { leida: true },
    });
    return { updated: true };
  }

  // ─── Tablón ────────────────────────────────────────────────────────────────

  static async listPublicaciones(condominioId: string | null, role: Role, params: PaginationParams = {}) {
    const tenant = tenantWhere(condominioId, role);
    const { page, pageSize, skip } = getPaginationParams(params);

    const where = {
      ...notDeleted,
      ...tenant,
      isActive: true,
      ...(params.search
        ? {
            OR: [
              { titulo: { contains: params.search, mode: "insensitive" as const } },
              { contenido: { contains: params.search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const [data, total] = await Promise.all([
      prisma.publicacionTablon.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
        include: {
          autor: { select: autorSelect },
          _count: { select: { comentarios: true } },
        },
      }),
      prisma.publicacionTablon.count({ where }),
    ]);

    return buildPaginatedResult(data, total, page, pageSize);
  }

  static async getPublicacionById(id: string, condominioId: string | null, role: Role) {
    const tenant = tenantWhere(condominioId, role);
    return prisma.publicacionTablon.findFirst({
      where: { id, ...notDeleted, ...tenant },
      include: {
        autor: { select: autorSelect },
        comentarios: {
          where: notDeleted,
          orderBy: { createdAt: "asc" },
          include: { user: { select: autorSelect } },
        },
      },
    });
  }

  static async createPublicacion(
    input: PublicacionTablonInput,
    actorId: string,
    condominioId: string
  ) {
    return prisma.publicacionTablon.create({
      data: {
        condominioId,
        autorId: actorId,
        titulo: input.titulo,
        contenido: input.contenido,
        ...auditCreate(actorId),
      },
      include: { autor: { select: autorSelect } },
    });
  }

  static async addComentarioTablon(
    publicacionId: string,
    input: ComentarioTablonInput,
    actorId: string,
    condominioId: string | null,
    role: Role
  ) {
    const tenant = tenantWhere(condominioId, role);
    const publicacion = await prisma.publicacionTablon.findFirst({
      where: { id: publicacionId, ...notDeleted, ...tenant },
    });
    if (!publicacion) throw new Error("Publicación no encontrada");

    const comentario = await prisma.comentarioTablon.create({
      data: {
        publicacionId,
        userId: actorId,
        contenido: input.contenido,
        ...auditCreate(actorId),
      },
      include: { user: { select: autorSelect } },
    });

    if (publicacion.autorId !== actorId) {
      await prisma.notificacion.create({
        data: {
          condominioId: publicacion.condominioId,
          userId: publicacion.autorId,
          titulo: "Nuevo comentario en tu publicación",
          mensaje: publicacion.titulo,
          tipo: TipoNotificacion.TABLON,
          enlace: `/comunicacion/tablero/${publicacionId}`,
          referenciaId: publicacionId,
        },
      });
    }

    return comentario;
  }

  static async dashboard(condominioId: string, userId: string, role: Role) {
    const [anunciosRecientes, noLeidas, publicacionesRecientes] = await Promise.all([
      this.listAnuncios(role, condominioId, { pageSize: 3 }),
      this.countNoLeidas(userId, condominioId),
      this.listPublicaciones(condominioId, role, { pageSize: 3 }),
    ]);

    return {
      anunciosRecientes: anunciosRecientes.data,
      publicacionesRecientes: publicacionesRecientes.data,
      notificacionesNoLeidas: noLeidas,
    };
  }
}
