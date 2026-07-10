import {
  badRequest,
  created,
  ok,
  requireAccessAsambleas,
  requireApiAuth,
  requireManageAsambleas,
  serverError,
} from "@/lib/api-helpers";
import { AsambleasService } from "@/lib/services/asambleas.service";
import { asambleaSchema } from "@/lib/validations/asambleas";
import { parsePaginationFromSearchParams } from "@/utils/api";

export async function GET(request: Request) {
  try {
    const { user, response } = await requireApiAuth();
    if (response) return response;
    const denied = requireAccessAsambleas(user!.role);
    if (denied) return denied;

    const condominioId = user!.condominioId;
    if (!condominioId) return badRequest("Selecciona un condominio");

    const { searchParams } = new URL(request.url);
    const params = parsePaginationFromSearchParams(searchParams);
    const data = await AsambleasService.listAsambleas(user!.role, condominioId, params);
    return ok(data);
  } catch {
    return serverError();
  }
}

export async function POST(request: Request) {
  try {
    const { user, response } = await requireApiAuth();
    if (response) return response;
    const denied = requireManageAsambleas(user!.role);
    if (denied) return denied;

    const body = await request.json();
    const parsed = asambleaSchema.safeParse(body);
    if (!parsed.success) return badRequest(parsed.error.errors[0].message);

    const condominioId = parsed.data.condominioId ?? user!.condominioId;
    if (!condominioId) return badRequest("Condominio no especificado");

    const asamblea = await AsambleasService.createAsamblea(
      parsed.data,
      user!.id,
      condominioId
    );

    if (body.notificar) {
      await AsambleasService.notificarAsamblea(
        asamblea.id,
        condominioId,
        asamblea.titulo
      );
    }

    return created(asamblea);
  } catch (error) {
    if (error instanceof Error) return badRequest(error.message);
    return serverError();
  }
}
