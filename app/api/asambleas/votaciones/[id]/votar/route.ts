import {
  badRequest,
  created,
  requireAccessAsambleas,
  requireApiAuth,
  serverError,
} from "@/lib/api-helpers";
import { AsambleasService } from "@/lib/services/asambleas.service";
import { emitirVotoSchema } from "@/lib/validations/asambleas";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { user, response } = await requireApiAuth();
    if (response) return response;
    const denied = requireAccessAsambleas(user!.role);
    if (denied) return denied;

    const { id } = await params;
    const body = await request.json();
    const parsed = emitirVotoSchema.safeParse(body);
    if (!parsed.success) return badRequest(parsed.error.errors[0].message);

    const voto = await AsambleasService.emitirVoto(
      id,
      parsed.data.opcionId,
      user!.id,
      user!.role,
      user!.condominioId
    );
    return created(voto);
  } catch (error) {
    if (error instanceof Error) return badRequest(error.message);
    return serverError();
  }
}
