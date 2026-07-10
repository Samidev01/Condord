export const ESTADO_TICKET_LABELS: Record<string, string> = {
  ABIERTO: "Abierto",
  EN_PROGRESO: "En progreso",
  EN_ESPERA: "En espera",
  RESUELTO: "Resuelto",
  CERRADO: "Cerrado",
  CANCELADO: "Cancelado",
};

export const PRIORIDAD_TICKET_LABELS: Record<string, string> = {
  BAJA: "Baja",
  MEDIA: "Media",
  ALTA: "Alta",
  URGENTE: "Urgente",
};

export const ESTADO_TICKET_VARIANTS: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  ABIERTO: "default",
  EN_PROGRESO: "secondary",
  EN_ESPERA: "outline",
  RESUELTO: "secondary",
  CERRADO: "outline",
  CANCELADO: "destructive",
};

export const PRIORIDAD_TICKET_VARIANTS: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  BAJA: "outline",
  MEDIA: "secondary",
  ALTA: "default",
  URGENTE: "destructive",
};

export const ACCION_HISTORIAL_LABELS: Record<string, string> = {
  CREADO: "Ticket creado",
  ASIGNADO: "Asignación actualizada",
  ESTADO_CAMBIADO: "Estado actualizado",
  COMENTARIO: "Comentario agregado",
  ACTUALIZADO: "Ticket actualizado",
};
