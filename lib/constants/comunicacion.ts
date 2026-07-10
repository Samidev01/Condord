export const TIPO_ANUNCIO_LABELS: Record<string, string> = {
  GENERAL: "General",
  URGENTE: "Urgente",
  EVENTO: "Evento",
  AVISO: "Aviso",
};

export const AUDIENCIA_ANUNCIO_LABELS: Record<string, string> = {
  TODOS: "Todos",
  RESIDENTES: "Residentes",
  ADMINISTRACION: "Administración",
  PROVEEDORES: "Proveedores",
};

export const TIPO_NOTIFICACION_LABELS: Record<string, string> = {
  ANUNCIO: "Anuncio",
  SISTEMA: "Sistema",
  FINANZAS: "Finanzas",
  MANTENIMIENTO: "Mantenimiento",
  TABLON: "Tablón",
};

export const TIPO_ANUNCIO_VARIANTS: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  GENERAL: "secondary",
  URGENTE: "destructive",
  EVENTO: "default",
  AVISO: "outline",
};
