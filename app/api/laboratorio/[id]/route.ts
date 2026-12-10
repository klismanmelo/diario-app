import { comUsuario, erro } from "@/app/libs/api-servidor";
import { obterExercicio } from "@/app/services/laboratorio";

/** GET /api/laboratorio/:id: exercício com referências e resposta. 404 se não for seu. */
export const GET = comUsuario(
    async (_request, usuario, { params }: RouteContext<"/api/laboratorio/[id]">) => {
        const { id } = await params;
        const exercicio = await obterExercicio(usuario.id, id);
        if (!exercicio) return erro(404, "Exercício não encontrado.");
        return Response.json({ ok: true, exercicio });
    },
);
