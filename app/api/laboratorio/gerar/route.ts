import { revalidatePath } from "next/cache";
import { comUsuario, lerCorpo, resultado } from "@/app/libs/api-servidor";
import { pedidoGeracao } from "@/app/libs/esquemas";
import { gerarExercicio } from "@/app/services/laboratorio";

// Com um modelo local, gerar pode levar alguns minutos.
export const maxDuration = 300;

/** POST /api/laboratorio/gerar: o agente cria um exercício novo. */
export const POST = comUsuario(async (request, usuario) => {
    const corpo = await lerCorpo(request, pedidoGeracao);
    if ("resposta" in corpo) return corpo.resposta;

    const r = await gerarExercicio(usuario.id, corpo.dados.categoria, corpo.dados.nivel);
    if (r.ok) revalidatePath("/laboratorio");
    return resultado(r);
});
