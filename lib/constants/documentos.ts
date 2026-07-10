export const CATEGORIA_DOCUMENTO_LABELS: Record<string, string> = {
  REGLAMENTO: "Reglamento",
  ACTA: "Acta",
  FINANCIERO: "Financiero",
  LEGAL: "Legal",
  CONTRATO: "Contrato",
  OTRO: "Otro",
};

export const ESTADO_ASAMBLEA_LABELS: Record<string, string> = {
  PROGRAMADA: "Programada",
  EN_CURSO: "En curso",
  CERRADA: "Cerrada",
  CANCELADA: "Cancelada",
};

export const ESTADO_VOTACION_LABELS: Record<string, string> = {
  BORRADOR: "Borrador",
  ABIERTA: "Abierta",
  CERRADA: "Cerrada",
};

export const ESTADO_ASAMBLEA_VARIANTS: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  PROGRAMADA: "outline",
  EN_CURSO: "default",
  CERRADA: "secondary",
  CANCELADA: "destructive",
};

export const ESTADO_VOTACION_VARIANTS: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  BORRADOR: "outline",
  ABIERTA: "default",
  CERRADA: "secondary",
};
