import { requireAuth } from "@/lib/auth-helpers";
import { SeleccionarCondominio } from "@/components/condominios/seleccionar-condominio";

export default async function SeleccionarCondominioPage() {
  await requireAuth();
  return <SeleccionarCondominio />;
}
