import {
  EstadoAsamblea,
  EstadoVotacion,
  Role,
  TipoNotificacion,
  TipoVotacion,
} from "@prisma/client";
import {
  auditCreate,
  auditUpdate,
  buildPaginatedResult,
  getPaginationParams,
  notDeleted,
  prisma,
  tenantWhere,
} from "./base";
import { canVote } from "@/lib/constants/roles";
import type {
  ActualizarAsambleaInput,
  ActualizarVotacionInput,
  AsambleaInput,
  VotacionInput,
} from "@/lib/validations/asambleas";
import type { PaginationParams } from "@/types";

const userSelect = { id: true, name: true, email: true };

function defaultOpciones(tipo: TipoVotacion, custom?: string[]) {
  if (custom?.length) return custom;
  if (tipo === TipoVotacion.SI_NO) return ["Sí", "No", "Abstención"];
  return ["Opción A", "Opción B"];
}

export class AsambleasService {
  static async listAsambleas(
    role: Role,
    condominioId: string | null,
    params: PaginationParams = {}
  ) {
    const tenant = tenantWhere(condominioId, role);
    const { page, pageSize, skip } = getPaginationParams(params);

    const where = { ...notDeleted, ...tenant, isActive: true };

    const [data, total] = await Promise.all([
      prisma.asamblea.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { fechaProgramada: "desc" },
        include: {
          creadoPor: { select: userSelect },
          _count: { select: { votaciones: true } },
        },
      }),
      prisma.asamblea.count({ where }),
    ]);

    return buildPaginatedResult(data, total, page, pageSize);
  }

  static async getAsambleaById(id: string, role: Role, condominioId: string | null) {
    const tenant = tenantWhere(condominioId, role);
    return prisma.asamblea.findFirst({
      where: { id, ...notDeleted, ...tenant },
      include: {
        creadoPor: { select: userSelect },
        votaciones: {
          where: notDeleted,
          orderBy: { orden: "asc" },
          include: {
            opciones: { orderBy: { orden: "asc" } },
            _count: { select: { votos: true } },
          },
        },
      },
    });
  }

  static async createAsamblea(input: AsambleaInput, actorId: string, condominioId: string) {
    return prisma.asamblea.create({
      data: {
        condominioId,
        titulo: input.titulo,
        descripcion: input.descripcion,
        fechaProgramada: input.fechaProgramada,
        actaUrl: input.actaUrl || null,
        creadoPorId: actorId,
        ...auditCreate(actorId),
      },
      include: { creadoPor: { select: userSelect } },
    });
  }

  static async updateAsamblea(
    id: string,
    input: ActualizarAsambleaInput,
    actorId: string,
    condominioId: string
  ) {
    const existing = await prisma.asamblea.findFirst({
      where: { id, condominioId, ...notDeleted },
    });
    if (!existing) return null;

    const data: Record<string, unknown> = { ...auditUpdate(actorId) };
    if (input.estado) {
      data.estado = input.estado;
      if (input.estado === EstadoAsamblea.EN_CURSO) data.fechaInicio = new Date();
      if (input.estado === EstadoAsamblea.CERRADA) data.fechaCierre = new Date();
    }
    if (input.actaUrl !== undefined) data.actaUrl = input.actaUrl || null;

    return prisma.asamblea.update({
      where: { id },
      data,
      include: { creadoPor: { select: userSelect } },
    });
  }

  static async createVotacion(input: VotacionInput, actorId: string, condominioId: string) {
    const asamblea = await prisma.asamblea.findFirst({
      where: { id: input.asambleaId, condominioId, ...notDeleted },
    });
    if (!asamblea) throw new Error("Asamblea no encontrada");

    const opcionesTexto = defaultOpciones(input.tipo, input.opciones);
    const count = await prisma.votacion.count({ where: { asambleaId: input.asambleaId } });

    return prisma.votacion.create({
      data: {
        condominioId,
        asambleaId: input.asambleaId,
        titulo: input.titulo,
        descripcion: input.descripcion,
        tipo: input.tipo,
        orden: count,
        opciones: {
          create: opcionesTexto.map((texto, i) => ({ texto, orden: i })),
        },
        ...auditCreate(actorId),
      },
      include: { opciones: true },
    });
  }

  static async updateVotacion(
    id: string,
    input: ActualizarVotacionInput,
    actorId: string,
    condominioId: string
  ) {
    const votacion = await prisma.votacion.findFirst({
      where: { id, condominioId, ...notDeleted },
    });
    if (!votacion) return null;

    const data: Record<string, unknown> = { ...auditUpdate(actorId) };
    if (input.estado) {
      data.estado = input.estado;
      if (input.estado === EstadoVotacion.ABIERTA) data.fechaInicio = new Date();
      if (input.estado === EstadoVotacion.CERRADA) data.fechaFin = new Date();
    }

    return prisma.votacion.update({
      where: { id },
      data,
      include: { opciones: true },
    });
  }

  static async emitirVoto(
    votacionId: string,
    opcionId: string,
    userId: string,
    role: Role,
    condominioId: string | null
  ) {
    if (!canVote(role)) throw new Error("No tienes permiso para votar");

    const tenant = tenantWhere(condominioId, role);
    const votacion = await prisma.votacion.findFirst({
      where: { id: votacionId, ...notDeleted, ...tenant, estado: EstadoVotacion.ABIERTA },
      include: { opciones: true },
    });
    if (!votacion) throw new Error("Votación no disponible");

    const opcionValida = votacion.opciones.some((o) => o.id === opcionId);
    if (!opcionValida) throw new Error("Opción inválida");

    const existente = await prisma.voto.findUnique({
      where: { votacionId_userId: { votacionId, userId } },
    });
    if (existente) throw new Error("Ya emitiste tu voto en esta votación");

    return prisma.voto.create({
      data: { votacionId, userId, opcionId },
    });
  }

  static async resultadosVotacion(votacionId: string, condominioId: string) {
    const votacion = await prisma.votacion.findFirst({
      where: { id: votacionId, condominioId, ...notDeleted },
      include: {
        opciones: {
          include: { _count: { select: { votos: true } } },
        },
        _count: { select: { votos: true } },
      },
    });
    if (!votacion) return null;

    const totalVotos = votacion._count.votos;
    return {
      votacion: {
        id: votacion.id,
        titulo: votacion.titulo,
        estado: votacion.estado,
        tipo: votacion.tipo,
      },
      totalVotos,
      resultados: votacion.opciones.map((o) => ({
        id: o.id,
        texto: o.texto,
        votos: o._count.votos,
        porcentaje: totalVotos > 0 ? Number(((o._count.votos / totalVotos) * 100).toFixed(1)) : 0,
      })),
    };
  }

  static async getVotoUsuario(votacionId: string, userId: string) {
    return prisma.voto.findUnique({
      where: { votacionId_userId: { votacionId, userId } },
      include: { opcion: true },
    });
  }

  static async notificarAsamblea(asambleaId: string, condominioId: string, titulo: string) {
    const miembros = await prisma.userCondominio.findMany({
      where: { condominioId, role: Role.RESIDENTE, ...notDeleted, isActive: true },
      select: { userId: true },
    });

    if (!miembros.length) return;

    await prisma.notificacion.createMany({
      data: miembros.map((m) => ({
        condominioId,
        userId: m.userId,
        titulo: "Nueva asamblea convocada",
        mensaje: titulo,
        tipo: TipoNotificacion.ASAMBLEA,
        enlace: `/asambleas/${asambleaId}`,
        referenciaId: asambleaId,
      })),
    });
  }
}
