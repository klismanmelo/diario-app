import { revalidatePath } from "next/cache";
import { comUsuario, lerCorpo, resultado } from "@/app/libs/api-servidor";
import { novaAnotacao } from "@/app/libs/esquemas";
import { listarEntradas, salvarEntrada } from "@/app/services/anotacoes";

/** GET /api/anotacoes: anotações de quem está logado, da mais recente à mais antiga. */
export const GET = comUsuario(async (_request, usuario) => {
    return Response.json({ ok: true, notas: await listarEntradas(usuario.id) });
});

/** POST /api/anotacoes: cria uma anotação. */
export const POST = comUsuario(async (request, usuario) => {
    const corpo = await lerCorpo(request, novaAnotacao);
    if ("resposta" in corpo) return corpo.resposta;

    const r = await salvarEntrada(usuario.id, corpo.dados);
    if (r.ok) revalidarAnotacoes();
    return resultado(r);
});

function revalidarAnotacoes() {
    revalidatePath("/bemvindo");
    revalidatePath("/anotacoes");
}
