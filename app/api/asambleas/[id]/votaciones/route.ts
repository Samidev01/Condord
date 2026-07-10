import {
  badRequest,
  created,
  requireApiAuth,
  requireManageAsambleas,
  serverError,
} from "@/lib/api-helpers";
import { AsambleasService } from "@/lib/services/asambleas.service";
import { votacionSchema } from "@/lib/validations/asambleas";

export async function POST(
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
    const parsed = votacionSchema.safeParse({ ...body, asambleaId: id });
    if (!parsed.success) return badRequest(parsed.error.errors[0].message);

    const votacion = await AsambleasService.createVotacion(
      parsed.data,
      user!.id,
      condominioId
    );
    return created(votacion);
  } catch (error) {
    if (error instanceof Error) return badRequest(error.message);
    return serverError();
  }
}
