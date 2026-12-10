import { revalidatePath } from "next/cache";
import { comUsuario, lerCorpo, resultado } from "@/app/libs/api-servidor";
import { resposta } from "@/app/libs/esquemas";
import { finalizarExercicio, salvarRascunho } from "@/app/services/laboratorio";

/**
 * PUT /api/laboratorio/:id/resposta: salva o texto do exercício.
 * Com `finalizar: true`, conclui o exercício; sem ele, é o autosave.
 */
export const PUT = comUsuario(
    async (request, usuario, { params }: RouteContext<"/api/laboratorio/[id]/resposta">) => {
        const { id } = await params;
        const corpo = await lerCorpo(request, resposta);
        if ("resposta" in corpo) return corpo.resposta;

        const { conteudo, segundos, finalizar } = corpo.dados;
        const entrada = { exercicioId: id, conteudo, segundos };
        const r = finalizar
            ? await finalizarExercicio(usuario.id, entrada)
            : await salvarRascunho(usuario.id, entrada);

        // O autosave roda a cada poucos segundos: só revalida quando o status muda.
        if (r.ok && r.mudouStatus) {
            revalidatePath("/laboratorio");
            revalidatePath(`/laboratorio/${id}`);
        }
        return resultado(r, !r.ok && r.error === "Exercício não encontrado." ? 404 : 400);
    },
);
