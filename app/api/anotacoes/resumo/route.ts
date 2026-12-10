import { comUsuario } from "@/app/libs/api-servidor";
import { obterResumo } from "@/app/services/anotacoes";

/** GET /api/anotacoes/resumo: números do diário e a última anotação. */
export const GET = comUsuario(async (_request, usuario) => {
    return Response.json({ ok: true, ...(await obterResumo(usuario.id)) });
});
