import { revalidatePath } from "next/cache";
import { comUsuario, erro, lerCorpo, resultado } from "@/app/libs/api-servidor";
import { filtroStatus, novoExercicio } from "@/app/libs/esquemas";
import { criarExercicio, listarExercicios } from "@/app/services/laboratorio";

/** GET /api/laboratorio?status=concluido: exercícios de quem está logado. */
export const GET = comUsuario(async (request, usuario) => {
    const status = filtroStatus.safeParse(
        new URL(request.url).searchParams.get("status") ?? undefined,
    );
    if (!status.success) return erro(400, "Status inválido.");
    return Response.json({
        ok: true,
        exercicios: await listarExercicios(usuario.id, status.data),
    });
});

/** POST /api/laboratorio: cadastro manual de um exercício com as referências. */
export const POST = comUsuario(async (request, usuario) => {
    const corpo = await lerCorpo(request, novoExercicio);
    if ("resposta" in corpo) return corpo.resposta;

    const r = await criarExercicio(usuario.id, corpo.dados);
    if (r.ok) revalidatePath("/laboratorio");
    return resultado(r);
});
