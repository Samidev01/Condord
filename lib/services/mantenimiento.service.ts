import { EstadoTicket, Role } from "@prisma/client";
import {
  auditCreate,
  auditUpdate,
  buildPaginatedResult,
  getPaginationParams,
  notDeleted,
  prisma,
  softDeleteData,
  tenantWhere,
} from "./base";
import { canManageMaintenance } from "@/lib/constants/roles";
import type {
  ActualizarTicketInput,
  CategoriaMantenimientoInput,
  ComentarioTicketInput,
  TicketMantenimientoInput,
} from "@/lib/validations/mantenimiento";
import type { PaginationParams } from "@/types";

const ticketInclude = {
  categoria: { select: { id: true, nombre: true } },
  unidad: { select: { id: true, codigo: true } },
  reportadoPor: { select: { id: true, name: true, email: true } },
  asignadoA: { select: { id: true, name: true, email: true } },
};

async function nextFolio(condominioId: string) {
  const count = await prisma.ticketMantenimiento.count({
    where: { condominioId },
  });
  return `TKT-${String(count + 1).padStart(4, "0")}`;
}

async function registrarHistorial(
  ticketId: string,
  userId: string | null,
  accion: string,
  detalle?: string,
  estadoAnterior?: string,
  estadoNuevo?: string
) {
  await prisma.ticketHistorial.create({
    data: {
      ticketId,
      userId,
      accion,
      detalle,
      estadoAnterior,
      estadoNuevo,
    },
  });
}

function ticketAccessWhere(
  role: Role,
  userId: string,
  condominioId: string | null
) {
  const tenant = tenantWhere(condominioId, role);

  if (canManageMaintenance(role)) {
    return { ...notDeleted, ...tenant };
  }

  if (role === Role.PROVEEDOR) {
    return {
      ...notDeleted,
      ...tenant,
      asignadoAId: userId,
    };
  }

  if (role === Role.RESIDENTE) {
    return {
      ...notDeleted,
      ...tenant,
      OR: [
        { reportadoPorId: userId },
        {
          unidad: {
            residentes: {
              some: { userId, ...notDeleted, isActive: true },
            },
          },
        },
      ],
    };
  }

  return { ...notDeleted, ...tenant, id: "__denied__" };
}

export class MantenimientoService {
  // ─── Categorías ────────────────────────────────────────────────────────────

  static async listCategorias(condominioId: string) {
    return prisma.categoriaMantenimiento.findMany({
      where: { condominioId, ...notDeleted, isActive: true },
      orderBy: { nombre: "asc" },
      include: { _count: { select: { tickets: true } } },
    });
  }

  static async createCategoria(
    input: CategoriaMantenimientoInput,
    actorId: string,
    condominioId: string
  ) {
    return prisma.categoriaMantenimiento.create({
      data: {
        nombre: input.nombre,
        descripcion: input.descripcion,
        condominioId,
        ...auditCreate(actorId),
      },
    });
  }

  static async updateCategoria(
    id: string,
    input: Partial<CategoriaMantenimientoInput>,
    actorId: string,
    condominioId: string
  ) {
    const existing = await prisma.categoriaMantenimiento.findFirst({
      where: { id, condominioId, ...notDeleted },
    });
    if (!existing) return null;

    return prisma.categoriaMantenimiento.update({
      where: { id },
      data: { ...input, ...auditUpdate(actorId) },
    });
  }

  static async softDeleteCategoria(id: string, actorId: string, condominioId: string) {
    const existing = await prisma.categoriaMantenimiento.findFirst({
      where: { id, condominioId, ...notDeleted },
    });
    if (!existing) return null;

    return prisma.categoriaMantenimiento.update({
      where: { id },
      data: { ...softDeleteData(actorId), isActive: false },
    });
  }

  // ─── Tickets ───────────────────────────────────────────────────────────────

  static async listTickets(
    role: Role,
    userId: string,
    condominioId: string | null,
    params: PaginationParams & {
      estado?: EstadoTicket;
      prioridad?: string;
      categoriaId?: string;
      unidadId?: string;
    } = {}
  ) {
    const { page, pageSize, skip } = getPaginationParams(params);
    const where = {
      ...ticketAccessWhere(role, userId, condominioId),
      ...(params.estado ? { estado: params.estado } : {}),
      ...(params.prioridad ? { prioridad: params.prioridad as never } : {}),
      ...(params.categoriaId ? { categoriaId: params.categoriaId } : {}),
      ...(params.unidadId ? { unidadId: params.unidadId } : {}),
      ...(params.search
        ? {
            OR: [
              { titulo: { contains: params.search, mode: "insensitive" as const } },
              { folio: { contains: params.search, mode: "insensitive" as const } },
              { descripcion: { contains: params.search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const [data, total] = await Promise.all([
      prisma.ticketMantenimiento.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        include: ticketInclude,
      }),
      prisma.ticketMantenimiento.count({ where }),
    ]);

    return buildPaginatedResult(data, total, page, pageSize);
  }

  static async getTicketById(
    id: string,
    role: Role,
    userId: string,
    condominioId: string | null
  ) {
    const where = { id, ...ticketAccessWhere(role, userId, condominioId) };
    return prisma.ticketMantenimiento.findFirst({
      where,
      include: {
        ...ticketInclude,
        historial: {
          orderBy: { createdAt: "desc" },
          include: { user: { select: { id: true, name: true, email: true } } },
        },
        comentarios: {
          where: canManageMaintenance(role) ? notDeleted : { ...notDeleted, esInterno: false },
          orderBy: { createdAt: "asc" },
          include: { user: { select: { id: true, name: true, email: true } } },
        },
      },
    });
  }

  static async createTicket(
    input: TicketMantenimientoInput,
    actorId: string,
    condominioId: string
  ) {
    const folio = await nextFolio(condominioId);
    const unidadId = input.unidadId || null;

    const ticket = await prisma.ticketMantenimiento.create({
      data: {
        condominioId,
        categoriaId: input.categoriaId,
        unidadId,
        folio,
        titulo: input.titulo,
        descripcion: input.descripcion,
        ubicacion: input.ubicacion,
        prioridad: input.prioridad,
        reportadoPorId: actorId,
        ...auditCreate(actorId),
      },
      include: ticketInclude,
    });

    await registrarHistorial(
      ticket.id,
      actorId,
      "CREADO",
      `Ticket ${folio} creado`,
      undefined,
      EstadoTicket.ABIERTO
    );

    return ticket;
  }

  static async updateTicket(
    id: string,
    input: ActualizarTicketInput,
    actorId: string,
    role: Role,
    condominioId: string | null
  ) {
    const existing = await prisma.ticketMantenimiento.findFirst({
      where: { id, ...ticketAccessWhere(role, actorId, condominioId) },
    });
    if (!existing) return null;

    const isAdmin = canManageMaintenance(role);
    const isAssignedProvider =
      role === Role.PROVEEDOR && existing.asignadoAId === actorId;

    if (!isAdmin && !isAssignedProvider) {
      throw new Error("No tienes permiso para actualizar este ticket");
    }

    const data: Record<string, unknown> = { ...auditUpdate(actorId) };

    if (input.estado !== undefined) {
      data.estado = input.estado;
      if (input.estado === EstadoTicket.RESUELTO) {
        data.fechaResolucion = new Date();
      }
      if (input.estado === EstadoTicket.CERRADO) {
        data.fechaCierre = new Date();
      }
    }

    if (input.prioridad !== undefined) data.prioridad = input.prioridad;
    if (input.solucion !== undefined) data.solucion = input.solucion;
    if (input.categoriaId !== undefined && isAdmin) data.categoriaId = input.categoriaId;

    if (isAdmin) {
      if (input.asignadoAId !== undefined) data.asignadoAId = input.asignadoAId;
      if (input.notasInternas !== undefined) data.notasInternas = input.notasInternas;
    }

    const ticket = await prisma.ticketMantenimiento.update({
      where: { id },
      data,
      include: ticketInclude,
    });

    if (input.estado && input.estado !== existing.estado) {
      await registrarHistorial(
        id,
        actorId,
        "ESTADO_CAMBIADO",
        `Estado cambiado de ${existing.estado} a ${input.estado}`,
        existing.estado,
        input.estado
      );
    }

    if (input.asignadoAId !== undefined && input.asignadoAId !== existing.asignadoAId) {
      await registrarHistorial(
        id,
        actorId,
        "ASIGNADO",
        input.asignadoAId ? "Ticket asignado a proveedor" : "Asignación removida"
      );
    }

    return ticket;
  }

  static async addComentario(
    ticketId: string,
    input: ComentarioTicketInput,
    actorId: string,
    role: Role,
    condominioId: string | null
  ) {
    const ticket = await prisma.ticketMantenimiento.findFirst({
      where: { id: ticketId, ...ticketAccessWhere(role, actorId, condominioId) },
    });
    if (!ticket) throw new Error("Ticket no encontrado");

    if (input.esInterno && !canManageMaintenance(role)) {
      throw new Error("No puedes crear comentarios internos");
    }

    const comentario = await prisma.ticketComentario.create({
      data: {
        ticketId,
        userId: actorId,
        contenido: input.contenido,
        esInterno: input.esInterno,
        ...auditCreate(actorId),
      },
      include: { user: { select: { id: true, name: true, email: true } } },
    });

    await registrarHistorial(ticketId, actorId, "COMENTARIO", input.contenido.slice(0, 120));

    return comentario;
  }

  static async historialPorUnidad(
    unidadId: string,
    role: Role,
    userId: string,
    condominioId: string | null
  ) {
    const where = {
      unidadId,
      ...ticketAccessWhere(role, userId, condominioId),
    };

    return prisma.ticketMantenimiento.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 20,
      include: {
        categoria: { select: { nombre: true } },
        reportadoPor: { select: { name: true } },
        asignadoA: { select: { name: true } },
      },
    });
  }

  static async dashboard(
    role: Role,
    userId: string,
    condominioId: string
  ) {
    const baseWhere = ticketAccessWhere(role, userId, condominioId);

    const [abiertos, enProgreso, resueltos, urgentes, recientes] = await Promise.all([
      prisma.ticketMantenimiento.count({
        where: { ...baseWhere, estado: EstadoTicket.ABIERTO },
      }),
      prisma.ticketMantenimiento.count({
        where: { ...baseWhere, estado: EstadoTicket.EN_PROGRESO },
      }),
      prisma.ticketMantenimiento.count({
        where: {
          ...baseWhere,
          estado: { in: [EstadoTicket.RESUELTO, EstadoTicket.CERRADO] },
        },
      }),
      prisma.ticketMantenimiento.count({
        where: { ...baseWhere, prioridad: "URGENTE", estado: { notIn: [EstadoTicket.CERRADO, EstadoTicket.CANCELADO] } },
      }),
      prisma.ticketMantenimiento.findMany({
        where: baseWhere,
        orderBy: { createdAt: "desc" },
        take: 5,
        include: ticketInclude,
      }),
    ]);

    return { abiertos, enProgreso, resueltos, urgentes, recientes };
  }

  static async listProveedores(condominioId: string) {
    const miembros = await prisma.userCondominio.findMany({
      where: {
        condominioId,
        role: Role.PROVEEDOR,
        ...notDeleted,
        isActive: true,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });
    return miembros.map((m) => m.user);
  }
}
