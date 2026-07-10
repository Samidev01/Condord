import {
  badRequest,
  notFound,
  ok,
  requireAccessAsambleas,
  requireApiAuth,
  requireManageAsambleas,
  serverError,
} from "@/lib/api-helpers";
import { AsambleasService } from "@/lib/services/asambleas.service";
import { actualizarAsambleaSchema } from "@/lib/validations/asambleas";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, response } = await requireApiAuth();
    if (response) return response;
    const denied = requireAccessAsambleas(user!.role);
    if (denied) return denied;

    const { id } = await params;
    const asamblea = await AsambleasService.getAsambleaById(
      id,
      user!.role,
      user!.condominioId
    );
    if (!asamblea) return notFound();
    return ok(asamblea);
  } catch {
    return serverError();
  }
}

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
    const parsed = actualizarAsambleaSchema.safeParse(body);
    if (!parsed.success) return badRequest(parsed.error.errors[0].message);

    const asamblea = await AsambleasService.updateAsamblea(
      id,
      parsed.data,
      user!.id,
      condominioId
    );
    if (!asamblea) return notFound();
    return ok(asamblea);
  } catch (error) {
    if (error instanceof Error) return badRequest(error.message);
    return serverError();
  }
}
