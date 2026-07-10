import { EstadoCargo, Role } from "@prisma/client";
import {
  auditCreate,
  buildPaginatedResult,
  getPaginationParams,
  notDeleted,
  prisma,
  tenantWhere,
} from "./base";
import type {
  CuotaInput,
  GenerarCargosInput,
  PagoInput,
} from "@/lib/validations/finanzas";
import type { PaginationParams } from "@/types";

function periodoToDate(periodo: string, day = 1) {
  const [year, month] = periodo.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export class FinanzasService {
  static async listCuotas(
    role: Role,
    condominioId: string | null,
    params: PaginationParams = {}
  ) {
    const tenant = tenantWhere(condominioId, role);
    const { page, pageSize, skip } = getPaginationParams(params);

    const where = {
      ...notDeleted,
      ...tenant,
      ...(params.search
        ? {
            OR: [
              { nombre: { contains: params.search, mode: "insensitive" as const } },
              { descripcion: { contains: params.search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const [data, total] = await Promise.all([
      prisma.cuota.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: "desc" },
      }),
      prisma.cuota.count({ where }),
    ]);

    return buildPaginatedResult(data, total, page, pageSize);
  }

  static async createCuota(input: CuotaInput, actorId: string, condominioId: string) {
    return prisma.cuota.create({
      data: {
        ...input,
        condominioId,
        fechaInicio: input.fechaInicio ?? new Date(),
        ...auditCreate(actorId),
      },
    });
  }

  static async generateCargos(
    input: GenerarCargosInput,
    actorId: string,
    condominioId: string
  ) {
    const cuota = await prisma.cuota.findFirst({
      where: { id: input.cuotaId, condominioId, ...notDeleted, isActive: true },
    });
    if (!cuota) throw new Error("Cuota no encontrada");

    const unidades = await prisma.unidad.findMany({
      where: { condominioId, ...notDeleted, isActive: true },
      select: { id: true, codigo: true },
    });

    const fechaVencimiento = periodoToDate(input.periodo, cuota.diaVencimiento);
    let created = 0;

    for (const unidad of unidades) {
      const exists = await prisma.cargo.findFirst({
        where: {
          condominioId,
          unidadId: unidad.id,
          cuotaId: cuota.id,
          periodo: input.periodo,
          ...notDeleted,
        },
        select: { id: true },
      });

      if (exists) continue;

      await prisma.cargo.create({
        data: {
          condominioId,
          unidadId: unidad.id,
          cuotaId: cuota.id,
          periodo: input.periodo,
          concepto: `${cuota.nombre} ${input.periodo}`,
          fechaVencimiento,
          montoBase: cuota.monto,
          montoTotal: cuota.monto,
          saldoPendiente: cuota.monto,
          estado: EstadoCargo.PENDIENTE,
          ...auditCreate(actorId),
        },
      });
      created += 1;
    }

    return { created, totalUnidades: unidades.length, periodo: input.periodo };
  }

  static async listPagos(
    role: Role,
    condominioId: string | null,
    params: PaginationParams = {}
  ) {
    const tenant = tenantWhere(condominioId, role);
    const { page, pageSize, skip } = getPaginationParams(params);

    const where = {
      ...notDeleted,
      ...tenant,
    };

    const [data, total] = await Promise.all([
      prisma.pago.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { fechaPago: "desc" },
        include: {
          unidad: { select: { id: true, codigo: true } },
          cargo: { select: { id: true, concepto: true, periodo: true } },
          registradoPor: { select: { id: true, name: true, email: true } },
        },
      }),
      prisma.pago.count({ where }),
    ]);

    return buildPaginatedResult(data, total, page, pageSize);
  }

  static async registerPago(input: PagoInput, actorId: string, condominioId: string) {
    let resolvedUnidadId = input.unidadId ?? null;
    let cargo = null as Awaited<ReturnType<typeof prisma.cargo.findFirst>>;

    if (input.cargoId) {
      cargo = await prisma.cargo.findFirst({
        where: {
          id: input.cargoId,
          condominioId,
          ...notDeleted,
        },
      });

      if (!cargo) throw new Error("Cargo no encontrado");
      resolvedUnidadId = cargo.unidadId;
    }

    if (!resolvedUnidadId) {
      throw new Error("Debes indicar unidad o cargo");
    }

    const pago = await prisma.pago.create({
      data: {
        condominioId,
        unidadId: resolvedUnidadId,
        cargoId: input.cargoId ?? null,
        monto: input.monto,
        metodo: input.metodo,
        referencia: input.referencia,
        fechaPago: input.fechaPago ?? new Date(),
        notas: input.notas,
        registradoPorId: actorId,
        ...auditCreate(actorId),
      },
    });

    if (cargo) {
      const nuevoSaldo = Math.max(0, cargo.saldoPendiente - input.monto);
      const nuevoEstado =
        nuevoSaldo === 0
          ? EstadoCargo.PAGADO
          : nuevoSaldo < cargo.montoTotal
            ? EstadoCargo.PARCIAL
            : cargo.estado;

      await prisma.cargo.update({
        where: { id: cargo.id },
        data: {
          saldoPendiente: nuevoSaldo,
          estado: nuevoEstado,
          updatedBy: actorId,
        },
      });
    }

    return pago;
  }

  static async actualizarMorosidad(condominioId: string, actorId?: string) {
    const condominio = await prisma.condominio.findFirst({
      where: { id: condominioId, ...notDeleted },
      select: { tasaInteresMoratorio: true, diasGraciaMoratorio: true },
    });
    if (!condominio) throw new Error("Condominio no encontrado");

    const cargos = await prisma.cargo.findMany({
      where: {
        condominioId,
        ...notDeleted,
        estado: { in: [EstadoCargo.PENDIENTE, EstadoCargo.PARCIAL, EstadoCargo.VENCIDO] },
      },
    });

    const now = new Date();
    let updated = 0;

    for (const cargo of cargos) {
      const graceLimit = new Date(cargo.fechaVencimiento);
      graceLimit.setDate(graceLimit.getDate() + condominio.diasGraciaMoratorio);

      if (cargo.saldoPendiente <= 0) continue;
      if (now <= graceLimit) continue;

      const daysLate = Math.ceil((now.getTime() - graceLimit.getTime()) / (1000 * 60 * 60 * 24));
      const monthsLate = Math.max(1, Math.ceil(daysLate / 30));
      const interes = Number((cargo.montoBase * condominio.tasaInteresMoratorio * monthsLate).toFixed(2));
      const montoTotal = Number((cargo.montoBase + interes).toFixed(2));
      const saldo = Number(
        Math.max(0, montoTotal - (cargo.montoTotal - cargo.saldoPendiente)).toFixed(2)
      );

      await prisma.cargo.update({
        where: { id: cargo.id },
        data: {
          interesMoratorio: interes,
          montoTotal,
          saldoPendiente: saldo,
          estado: saldo > 0 ? EstadoCargo.VENCIDO : EstadoCargo.PAGADO,
          updatedBy: actorId ?? cargo.updatedBy ?? undefined,
        },
      });
      updated += 1;
    }

    return { updated };
  }

  static async dashboard(condominioId: string) {
    const [cargos, pagos] = await Promise.all([
      prisma.cargo.findMany({
        where: { condominioId, ...notDeleted },
        select: {
          estado: true,
          montoTotal: true,
          saldoPendiente: true,
          montoBase: true,
          interesMoratorio: true,
        },
      }),
      prisma.pago.findMany({
        where: { condominioId, ...notDeleted },
        select: { monto: true, fechaPago: true },
        orderBy: { fechaPago: "desc" },
        take: 10,
      }),
    ]);

    const totalFacturado = cargos.reduce((sum, c) => sum + c.montoTotal, 0);
    const totalPendiente = cargos.reduce((sum, c) => sum + c.saldoPendiente, 0);
    const totalPagado = totalFacturado - totalPendiente;
    const totalIntereses = cargos.reduce((sum, c) => sum + c.interesMoratorio, 0);
    const cargosVencidos = cargos.filter((c) => c.estado === EstadoCargo.VENCIDO).length;

    const morosidadPorcentaje =
      totalFacturado > 0 ? Number(((totalPendiente / totalFacturado) * 100).toFixed(2)) : 0;

    return {
      resumen: {
        totalFacturado,
        totalPagado,
        totalPendiente,
        totalIntereses,
        cargosVencidos,
        morosidadPorcentaje,
      },
      ultimosPagos: pagos,
    };
  }

  static async reporteIngresos(condominioId: string, desde?: Date, hasta?: Date) {
    const pagos = await prisma.pago.findMany({
      where: {
        condominioId,
        ...notDeleted,
        ...(desde || hasta
          ? {
              fechaPago: {
                ...(desde ? { gte: desde } : {}),
                ...(hasta ? { lte: hasta } : {}),
              },
            }
          : {}),
      },
      orderBy: { fechaPago: "asc" },
      include: {
        unidad: { select: { codigo: true } },
      },
    });

    return pagos;
  }
}
