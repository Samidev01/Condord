import { Role } from "@prisma/client";

export const ROLE_LABELS: Record<Role, string> = {
  SUPER_ADMIN: "Super Administrador",
  ADMIN_CONDOMINIO: "Administrador de Condominio",
  TESORERO: "Tesorero",
  RESIDENTE: "Residente",
  VIGILANTE: "Vigilante",
  PROVEEDOR: "Proveedor",
};

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  SUPER_ADMIN: "Acceso total al sistema y gestión de todos los condominios",
  ADMIN_CONDOMINIO: "Administración completa de un condominio",
  TESORERO: "Gestión financiera, cuotas y pagos",
  RESIDENTE: "Acceso a su unidad, pagos y comunicaciones",
  VIGILANTE: "Control de acceso y registro de visitas",
  PROVEEDOR: "Gestión de tickets de mantenimiento asignados",
};

/** Roles con acceso administrativo al condominio */
export const ADMIN_ROLES: Role[] = [
  Role.SUPER_ADMIN,
  Role.ADMIN_CONDOMINIO,
  Role.TESORERO,
];

/** Roles que pueden ver datos financieros */
export const FINANCIAL_ROLES: Role[] = [
  Role.SUPER_ADMIN,
  Role.ADMIN_CONDOMINIO,
  Role.TESORERO,
];

/** Roles con acceso al módulo de mantenimiento */
export const MAINTENANCE_ACCESS_ROLES: Role[] = [
  Role.SUPER_ADMIN,
  Role.ADMIN_CONDOMINIO,
  Role.RESIDENTE,
  Role.PROVEEDOR,
];

/** Roles que administran mantenimiento (categorías, asignaciones) */
export const MAINTENANCE_ADMIN_ROLES: Role[] = [
  Role.SUPER_ADMIN,
  Role.ADMIN_CONDOMINIO,
];

export function hasRole(userRole: Role, allowedRoles: Role[]): boolean {
  return allowedRoles.includes(userRole);
}

export function isSuperAdmin(role: Role): boolean {
  return role === Role.SUPER_ADMIN;
}

export function canManageCondominio(role: Role): boolean {
  return role === Role.SUPER_ADMIN || role === Role.ADMIN_CONDOMINIO;
}

export function canManageFinances(role: Role): boolean {
  return FINANCIAL_ROLES.includes(role);
}

export function canAccessMaintenance(role: Role): boolean {
  return MAINTENANCE_ACCESS_ROLES.includes(role);
}

export function canManageMaintenance(role: Role): boolean {
  return MAINTENANCE_ADMIN_ROLES.includes(role);
}

/** Todos los miembros del condominio pueden acceder a comunicación */
export const COMMUNICATION_ACCESS_ROLES: Role[] = [
  Role.SUPER_ADMIN,
  Role.ADMIN_CONDOMINIO,
  Role.TESORERO,
  Role.RESIDENTE,
  Role.VIGILANTE,
  Role.PROVEEDOR,
];

export function canAccessComunicacion(role: Role): boolean {
  return COMMUNICATION_ACCESS_ROLES.includes(role);
}

export function canManageAnuncios(role: Role): boolean {
  return role === Role.SUPER_ADMIN || role === Role.ADMIN_CONDOMINIO;
}

export const DOCUMENT_ACCESS_ROLES: Role[] = [
  Role.SUPER_ADMIN,
  Role.ADMIN_CONDOMINIO,
  Role.TESORERO,
  Role.RESIDENTE,
  Role.VIGILANTE,
  Role.PROVEEDOR,
];

export const REPORT_ACCESS_ROLES: Role[] = [
  Role.SUPER_ADMIN,
  Role.ADMIN_CONDOMINIO,
  Role.TESORERO,
];

export function canAccessDocumentos(role: Role): boolean {
  return DOCUMENT_ACCESS_ROLES.includes(role);
}

export function canManageDocumentos(role: Role): boolean {
  return role === Role.SUPER_ADMIN || role === Role.ADMIN_CONDOMINIO;
}

export function canAccessAsambleas(role: Role): boolean {
  return DOCUMENT_ACCESS_ROLES.includes(role);
}

export function canManageAsambleas(role: Role): boolean {
  return role === Role.SUPER_ADMIN || role === Role.ADMIN_CONDOMINIO;
}

export function canVote(role: Role): boolean {
  return role === Role.RESIDENTE || role === Role.ADMIN_CONDOMINIO || role === Role.SUPER_ADMIN;
}

export function canAccessReportes(role: Role): boolean {
  return REPORT_ACCESS_ROLES.includes(role);
}
