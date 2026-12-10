import { revalidatePath } from "next/cache";
import { comUsuario, erro, lerCorpo, resultado } from "@/app/libs/api-servidor";
import { edicaoAnotacao } from "@/app/libs/esquemas";
import { atualizarEntrada, obterEntrada } from "@/app/services/anotacoes";

type Contexto = RouteContext<"/api/anotacoes/[id]">;

/** GET /api/anotacoes/:id: uma anotação completa. 404 se não for sua. */
export const GET = comUsuario(async (_request, usuario, { params }: Contexto) => {
    const { id } = await params;
    const nota = await obterEntrada(usuario.id, id);
    if (!nota) return erro(404, "Anotação não encontrada.");
    return Response.json({ ok: true, nota });
});

/** PATCH /api/anotacoes/:id: edita título e texto. */
export const PATCH = comUsuario(async (request, usuario, { params }: Contexto) => {
    const { id } = await params;
    const corpo = await lerCorpo(request, edicaoAnotacao);
    if ("resposta" in corpo) return corpo.resposta;

    const r = await atualizarEntrada(usuario.id, id, corpo.dados);
    if (r.ok) {
        revalidatePath("/bemvindo");
        revalidatePath("/anotacoes");
        revalidatePath(`/anotacoes/${id}`);
    }
    return resultado(r, !r.ok && r.error === "Anotação não encontrada." ? 404 : 400);
});
