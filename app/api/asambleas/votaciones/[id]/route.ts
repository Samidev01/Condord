import {
  badRequest,
  ok,
  requireAccessAsambleas,
  requireApiAuth,
  requireManageAsambleas,
  serverError,
} from "@/lib/api-helpers";
import { AsambleasService } from "@/lib/services/asambleas.service";
import { actualizarVotacionSchema } from "@/lib/validations/asambleas";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, response } = await requireApiAuth();
    if (response) return response;
    const denied = requireManageAsambleas(user!.role);
    if (denied) return denied;

    const condominioId = user!.condominioId;
    if (!condominioId) return badRequest("Selecciona un condominio");

    const { id } = await params;
    const body = await request.json();
    const parsed = actualizarVotacionSchema.safeParse(body);
    if (!parsed.success) return badRequest(parsed.error.errors[0].message);

    const votacion = await AsambleasService.updateVotacion(
      id,
      parsed.data,
      user!.id,
      condominioId
    );
    if (!votacion) return badRequest("Votación no encontrada");
    return ok(votacion);
  } catch (error) {
    if (error instanceof Error) return badRequest(error.message);
    return serverError();
  }
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, response } = await requireApiAuth();
    if (response) return response;
    const denied = requireAccessAsambleas(user!.role);
    if (denied) return denied;

    const condominioId = user!.condominioId;
    if (!condominioId) return badRequest("Selecciona un condominio");

    const { id } = await params;
    const resultados = await AsambleasService.resultadosVotacion(id, condominioId);
    if (!resultados) return badRequest("Votación no encontrada");
    return ok(resultados);
  } catch {
    return serverError();
  }
}
